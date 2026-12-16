import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { NgForm } from '@angular/forms';
import { LovCatalogoProductosComponent } from '../../lov/catalogoproductos/componentes/lov.catalogoProductos.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { AccordionModule } from 'primeng/accordion';
import { ChipModule } from 'primeng/chip';
import { CardModule } from 'primeng/card';
import { DividerModule } from 'primeng/divider';

@Component({
    selector: 'app-persona-inventario',
    templateUrl: 'personaInventario.html',
    imports: [SharedModule, LovPersonasComponent, AccordionModule, ChipModule, CardModule, DividerModule, LovCatalogoProductosComponent],
})
export class PersonaInventarioComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(LovCatalogoProductosComponent, { static: false })
    private lovCatalogoProductos: LovCatalogoProductosComponent;

    totalCosto: number = 0;
    totalVentas: number = 0;

    permiteBusquedaPorPersona: boolean = true;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TperInventario', 'TPERINVENTARIO', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.registro.pk.cpersona = this.mcampos.cpersona;
        this.registro.mdatos.npersona = this.mcampos.npersona;
        this.registro.mesinventario = this.eliminarDiadeLaFecha(this.fechaToInteger(new Date()));

    }

    actualizar() {
        super.actualizar();
        this.procesoSumatoria();
    }

    eliminar() {
        super.eliminar();
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
        this.registro.mdatos.npersona = this.mcampos.npersona;
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', '', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TperCatalogoProductos', 'nombre', 'nproducto', 'i.pk.producto=t.pk.producto and i.pk.ctipoitem=t.pk.ctipoitem and i.pk.cpersona=t.pk.cpersona');
        consulta.addSubquery('TperTipoItemInventario', 'descripcion', 'ntipoproducto', 'i.pk=t.pk.ctipoitem');
        consulta.cantidad = 20;
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeError('FILTROS DE CONSULTA REQUERIDOS');
            return false;
        }
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        if (resp.cod !== 'OK') {
            return;
        }

        this.procesoSumatoria();
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
        this.rqMantenimiento.cpersona = this.mcampos.cpersona;
        super.grabar({ multiplecommit: false });
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any, dtoext = null) {
        super.postCommitEntityBean(resp, dtoext);
    }

    /**Muestra lov de personas */
    mostrarLovPersonas(): void {
        this.lovPersonas.mfiltros.tipodepersona = 'N';
        if (this.tran === 6) {
            this.lovPersonas.mfiltrosesp.csocio = 'is not null';
        }
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
            this.mfiltros.pk_cpersona = reg.registro.cpersona;

            this.consultar();

        }
    }

    agregarNuevoRegistro() {
        super.limpiarMensajes();

        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeError('FILTROS DE CONSULTA REQUERIDOS');
            return false;
        }

        this.lovCatalogoProductos.mfiltros.pk_cpersona = this.mfiltros.pk_cpersona;
        this.lovCatalogoProductos.mfiltrosesp.pk_ctipoitem = 'in (\'T\', \'P\', \'M\')';
        this.lovCatalogoProductos.consultar();
        this.lovCatalogoProductos.showDialog();
    }

    fijarLovCatalogoInventarios(reg: any) {
        if (reg.registro !== undefined) {
            if (this.validarDuplicados(reg)) {
                setTimeout(() => {
                    super.mostrarMensajeError(reg.registro.nombre + ' YA ESTA INGRESADO PREVIAMENTE');
                }, 100);

                return;
            }
            this.crearNuevo();
            this.registro.pk.producto = reg.registro.pk.producto;
            this.registro.pk.ctipoitem = reg.registro.pk.ctipoitem;
            this.registro.mdatos.nproducto = reg.registro.nombre;
            this.registro.mdatos.ntipoproducto = reg.registro.mdatos.tipoproducto;
        }
    }

    eliminarDiadeLaFecha(date: number | null): number | null {
        if (date === null) {
            return null;
        }

        // Convert the number to a string
        const dateString = date.toString();

        // Extract the month and day parts
        const yearMonthString = dateString.slice(0, 6);

        return parseInt(yearMonthString, 10);
    }

    procesoSumatoria() {
        this.totalCosto = this.obtenerSumatoriaCosto();
        this.totalVentas = this.obtenerSumatoriaVentas();
    }

    public obtenerSumatoriaVentas() {
        let suma = 0;
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                const item = this.lregistros[i];
                if (item !== undefined && !isNaN(item.cantidad) && !isNaN(item.precioventaunitario)) {
                    const monto: number = item.cantidad * item.precioventaunitario;
                    suma += parseFloat(String(monto));
                }
            }
        }
        return suma;
    }

    public obtenerSumatoriaCosto() {
        let suma = 0;
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                const item = this.lregistros[i];
                if (item !== undefined && !isNaN(item.cantidad) && !isNaN(item.costounitario)) {
                    const monto: number = item.cantidad * item.costounitario;
                    suma += parseFloat(String(monto));
                }
            }
        }
        return suma;
    }

    public validarDuplicados(reg: any): boolean {
        super.limpiarMensajes();
        const producto = reg.registro.pk.producto;
        const ctipoitem = reg.registro.pk.ctipoitem;

        let existe = false;
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                const item = this.lregistros[i];
                if (item !== undefined && !this.estaVacio(item?.pk?.producto) && item?.pk?.producto === producto && !this.estaVacio(item?.pk?.ctipoitem) && item?.pk?.ctipoitem === ctipoitem) {
                    existe = true;
                }
            }
        }
        return existe;
    }

    validarNumero(event: any) {
        const charCode = (event.which) ? event.which : event.keyCode;

        // Permitir solo números y evitar caracteres especiales
        if (charCode < 48 || charCode > 57) {
            event.preventDefault();
        }
    }


}
