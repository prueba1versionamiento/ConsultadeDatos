import { Component, OnInit, AfterViewInit, Input, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovCatalogoProductosComponent } from '@cima/modulos/personas/lov/catalogoproductos/componentes/lov.catalogoProductos.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { AccordionModule } from 'primeng/accordion';
import { CardModule } from 'primeng/card';
import { ChipModule } from 'primeng/chip';

@Component({
    selector: 'app-persona-servicios',
    templateUrl: '_personaServicios.html',
    styles: [
        `
          .z-savings-account-border {
              border-bottom: 2px solid var(--primary-color);
              margin-bottom: 15px;
          }
        `
    ],
    imports: [SharedModule, LovCatalogoProductosComponent, AccordionModule, CardModule, ChipModule]
})
export class PersonaServiciosComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild(LovCatalogoProductosComponent, { static: false })
    private lovCatalogoProductos: LovCatalogoProductosComponent;

    @Input() gastos: BaseComponent;

    /**
     * Variables para presentar los datos de la seccion SERVICIOS
     */
    mostrarVentas = false;
    mostrarCompras = false;

    totalesVentaPorNegocio: Record<number, number> = {};
    totalesCompraPorNegocio: Record<number, number> = {};

    tipoCompraVenta: string = '';

    @Input()
    lnegocios: any[] = [];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TperServicios', 'TPERSERVICIOS', false);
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
        this.registro.mesventa = this.eliminarDiadeLaFecha(this.fechaToInteger(new Date()));
    }

    actualizar() {
        // No existe para el padre
        super.actualizar();
    }

    eliminar() {
        // No existe para el padre
        super.eliminar();
        this.procesoSumatoria();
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
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', '', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TperCatalogoProductos', 'nombre', 'nombreProducto', 'i.pk.producto=t.pk.producto and i.pk.ctipoitem=t.pk.ctipoitem and i.pk.cpersona=t.pk.cpersona');
        consulta.addSubquery('TperCatalogoProductos', 'unidad', 'unidad', 'i.pk.producto=t.pk.producto and i.pk.ctipoitem=t.pk.ctipoitem and i.pk.cpersona=t.pk.cpersona');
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

    obtenerListaVentas(cnegocio: number): any {
        const lVentas = [];
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                const item = this.lregistros[i];
                if (item !== undefined && !this.estaVacio(item.compraventa) && item.compraventa === 'V' && item.pk.cnegocio === cnegocio) {
                    lVentas.push(item);
                }
            }
        }
        return lVentas;
    }

    obtenerListaCompras(cnegocio: number): any {
        const lCompras = [];
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                const item = this.lregistros[i];
                if (item !== undefined && !this.estaVacio(item.compraventa) && item.compraventa === 'C' && item.pk.cnegocio === cnegocio) {
                    lCompras.push(item);
                }
            }
        }
        return lCompras;
    }

    agregarNuevaVenta() {
        super.limpiarMensajes();
        this.tipoCompraVenta = 'V';
        this.lovCatalogoProductos.mfiltros.pk_cpersona = this.mfiltros.pk_cpersona;
        this.lovCatalogoProductos.mfiltros.pk_ctipoitem = 'T';
        this.lovCatalogoProductos.consultar();
        this.lovCatalogoProductos.showDialog();
    }

    agregarNuevaCompra() {
        super.limpiarMensajes();
        this.tipoCompraVenta = 'C';
        this.lovCatalogoProductos.mfiltros.pk_cpersona = this.mfiltros.pk_cpersona;
        this.lovCatalogoProductos.mfiltros.pk_ctipoitem = 'S';
        this.lovCatalogoProductos.consultar();
        this.lovCatalogoProductos.showDialog();
    }

    /**Retorno de lov de catalogos del producto */
    fijarLovCatalogoServicios(reg: any) {
        if (reg.registro !== undefined) {
            if (this.validarDuplicados(reg)) {
                setTimeout(() => {
                    super.mostrarMensajeError(reg.registro.nombre + ' YA ESTA INGRESADO PREVIAMENTE ACTUALICE EL MONTO');
                }, 200);

                return;
            }
            this.crearNuevo();
            this.registro.pk.producto = reg.registro.pk.producto;
            this.registro.pk.ctipoitem = reg.registro.pk.ctipoitem;
            this.registro.compraventa = this.tipoCompraVenta;
            this.registro.mdatos.nombreProducto = reg.registro.nombre;
            this.registro.mdatos.unidad = reg.registro.unidad;
            this.actualizar();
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
        this.totalesCompraPorNegocio = {};
        this.totalesVentaPorNegocio = {};

        this.lnegocios.forEach(item => {
            this.totalesCompraPorNegocio[item.pk.cnegocio] = this.obtenerSumatoria(this.obtenerListaCompras(item.pk.cnegocio));
            this.totalesVentaPorNegocio[item.pk.cnegocio] = this.obtenerSumatoria(this.obtenerListaVentas(item.pk.cnegocio));
        });
    }

    public obtenerSumatoria(listaBalance) {
        let suma = 0;
        for (const i in listaBalance) {
            if (listaBalance.hasOwnProperty(i)) {
                const item = listaBalance[i];
                if (item !== undefined && !isNaN(item.cantidad) && !isNaN(item.valor)) {
                    const monto: number = item.cantidad * item.valor;
                    suma += parseFloat(String(monto));
                }
            }
        }
        return suma;
    }

    cerrarDialogoVentas() {
        this.limpiarMensajes();
        const registros = this.obtenerListaVentas(this.mcampos.cnegocio);
        const registrosInvalidos = registros.some(reg => !reg.cantidad || !reg.valor || !reg.pk.producto);
        if (registrosInvalidos) {
            this.mostrarMensajeError('Por favor, complete todos los campos requeridos.');
        } else {
            this.mostrarVentas = false;
        }

    }

    cerrarDialogoCompras() {
        this.limpiarMensajes();
        const registros = this.obtenerListaCompras(this.mcampos.cnegocio);
        const registrosInvalidos = registros.some(reg => !reg.cantidad || !reg.valor || !reg.pk.producto);
        if (registrosInvalidos) {
            this.mostrarMensajeError('Por favor, complete todos los campos requeridos.');
        } else {
            this.mostrarCompras = false;
        }
    }


    public validarDuplicados(reg: any): boolean {
        super.limpiarMensajes();
        const producto = reg.registro.pk.producto;
        const ctipoitem = reg.registro.pk.ctipoitem;

        let existe = false;
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                const item = this.lregistros[i];
                if (item !== undefined && !this.estaVacio(item?.pk?.producto) && item?.pk?.producto === producto && !this.estaVacio(item?.pk?.ctipoitem) && item?.pk?.ctipoitem === ctipoitem
                    && !this.estaVacio(item?.compraventa) && item?.compraventa === this.tipoCompraVenta) {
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

    // Evento al dar click en el card del negocio
    onTapVentas(negocioItem: any) {
        this.mostrarVentas = true;
        this.mcampos.cnegocio = negocioItem.pk.cnegocio;
    }

    onTapCompras(negocioItem: any) {
        this.mostrarCompras = true;
        this.mcampos.cnegocio = negocioItem.pk.cnegocio;
    }

    // Para logica de gastos
    onTapGasto(negocioItem: any) {
        this.gastos['onTap'](negocioItem);
    }

}
