import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { Message } from '@cima/libreria/Message';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovCatalogosDetalleComponent } from '@cima/modulos/generales/lov/catalogosdetalle/componentes/lov.catalogosDetalle.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { MessageService } from 'primeng/api';
import { v4 as uuidv4 } from 'uuid';


@Component({
    selector: 'app-persona-gastos',
    templateUrl: '_personaGastos.html',
    styles: [
        `
          .z-savings-account-border {
              border-bottom: 2px solid var(--primary-color);
              margin-bottom: 15px;
          }
        `
    ],
    providers: [MessageService],
    imports: [SharedModule, LovCatalogosDetalleComponent]
})
export class PersonasGastosComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild(LovCatalogosDetalleComponent, { static: false })
    lovCatalogoDetalle: LovCatalogosDetalleComponent;

    /**
     * Variables para presentar los datos de la seccion COMERCIALIZACION
     */
    mostrarGastos = false;

    totalesGastosPorNegocio: Record<number, number> = {};
    tipoLovComercio: string = '';

    lregistrosFiltrados: any[] = [];

    @Input()
    lnegocios: any[] = [];

    public msgserror: Message[];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TperNegocioGastos', 'TPERNEGOCIOGASTOS', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init();
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.registro.pk.cpersona = this.mfiltros.pk_cpersona;
        this.registro.pk.cnegocio = this.mcampos.cnegocio;
    }

    actualizar() {
        super.actualizar();
    }

    eliminar() {
        super.eliminar();
        this.procesoSumatoria();
        this.filtrarRegistrosPorNegocio(this.mcampos.cnegocio);
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    // Inicia CONSULTA *********************
    consultar() {
        // No existe para el padre
        //Se coonsulta para los hijos

    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', '', this.mfiltros, this.mfiltrosesp);
        // consulta.addSubquery('TperCatalogoProductos', 'nombre', 'nombreProducto', 'i.pk.producto=t.pk.producto and i.pk.ctipoitem=t.pk.ctipoitem and i.pk.cpersona=t.pk.cpersona');
        consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'nombreProducto', 'i.pk.ccatalogo=225 and i.pk.cdetalle=t.pk.producto and i.activo = 1 and i.clegal is not null');
        // consulta.addSubquery('TperCatalogoProductos', 'unidad', 'unidad', 'i.pk.producto=t.pk.producto and i.pk.ctipoitem=t.pk.ctipoitem and i.pk.cpersona=t.pk.cpersona');
        consulta.cantidad = 10;
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
        this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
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
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any, dtoext = null) {
        super.postCommitEntityBean(resp, dtoext);
    }
    // Fin MANTENIMIENTO *********************

    /**Muestra lov de catalogos detalle */
    mostrarLovCatalogos(): void {
        this.lovCatalogoDetalle.mdesabilitaFiltros['pk_ccatalogo'] = true;
        this.lovCatalogoDetalle.mfiltros.pk_ccatalogo = 225;

        if (!this.lovCatalogoDetalle.consulto) {
            this.lovCatalogoDetalle.consultar();
        }
        this.lovCatalogoDetalle.showDialog();
    }

    /**Retorno de lov de catalogos detalle */
    fijarLovCatalogosSelec(reg: any): void {
        if (reg.registro !== undefined) {
            if (this.validarDuplicadosCatalogo(reg)) {
                this.msgserror = [];
                if (this.estaVacio(this.registro.cpais)) {
                    this.msgserror = [{ id: uuidv4(), severity: 'error', summary: reg.registro.nombre + ' YA ESTA INGRESADO PREVIAMENTE ACTUALICE EL MONTO' }];
                    return;
                }

                return;
            }
            this.crearNuevo();
            this.registro.pk.producto = parseInt(reg.registro.pk.cdetalle);
            this.registro.pk.ctipoitem = reg.registro.clegal;
            this.registro.mdatos.nombreProducto = reg.registro.nombre;
            this.registro.mdatos.unidad = '';
            this.actualizar();
            this.filtrarRegistrosPorNegocio(this.mcampos.cnegocio);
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
        this.totalesGastosPorNegocio = {};

        this.lnegocios.forEach(item => {
            this.totalesGastosPorNegocio[item.pk.cnegocio] = this.obtenerSumatoriaGastos(item.pk.cnegocio);
        });
    }


    obtenerSumatoriaGastos(cnegocio: number) {
        let suma = this.lregistros
            .filter(item => item !== undefined && !isNaN(item.valor) && item.pk.cnegocio === cnegocio)
            .reduce((acc, item) => {
                return acc + item.valor;
            }, 0);
        return suma;
    }

    cerrarDialogo() {
        this.limpiarMensajes();
        const registrosInvalidos = this.lregistros.some(reg => !reg.valor);
        if (registrosInvalidos) {
            this.mostrarMensajeError('Por favor, complete todos los campos requeridos.');
        } else {
            this.mostrarGastos = false;
        }
    }

    public validarDuplicados(reg: any): boolean {
        this.limpiarMensajes();
        const producto = reg.registro.pk.producto;
        const ctipoitem = reg.registro.pk.ctipoitem;

        let existe = false;
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                const item = this.lregistros[i];
                if (item !== undefined && !this.estaVacio(item?.pk?.producto) && item?.pk?.producto === producto && !this.estaVacio(item?.pk?.ctipoitem) && item?.pk?.ctipoitem === ctipoitem
                    && !this.estaVacio(item?.pk?.cnegocio) && item?.pk?.cnegocio === this.mcampos.cnegocio) {
                    existe = true;
                }
            }
        }
        return existe;
    }

    public validarDuplicadosCatalogo(reg: any): boolean {
        // parseInt(reg.registro.pk.cdetalle);
        var gastos = this.lregistros.filter((obj) => (obj.pk.ctipoitem == reg.registro.clegal
            && obj.pk.producto == parseInt(reg.registro.pk.cdetalle) && obj.pk.cnegocio == this.mcampos.cnegocio));
        if (gastos.length > 0) return true;
        return false;
    }

    validarNumero(event: any) {
        const charCode = (event.which) ? event.which : event.keyCode;

        // Permitir solo números y evitar caracteres especiales
        if (charCode < 48 || charCode > 57) {
            event.preventDefault();
        }
    }

    // Evento al dar click en el card del negocio
    onTap(negocioItem: any) {
        this.mostrarGastos = true;
        this.filtrarRegistrosPorNegocio(negocioItem.pk.cnegocio);
    }

    filtrarRegistrosPorNegocio(cnegocio: number) {
        this.mcampos.cnegocio = cnegocio;
        this.lregistrosFiltrados = this.lregistros.filter(a => a.pk.cnegocio === cnegocio);
    }

}
