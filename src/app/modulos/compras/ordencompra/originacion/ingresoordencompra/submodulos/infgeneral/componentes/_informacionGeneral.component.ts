import { IngresoOrdenCompraComponent } from '../../../componentes/ingresoOrdenCompra.component';
import { LovTipoComprobanteSustentoComponent } from '@cima/modulos/compras/lov/tipocomprobantesustento/componentes/lov.tipoComprobanteSustento.component';
import { OrdenCompraComponent } from './../../orden/componentes/_ordenCompra.component';
import { PersonaDetalleOrdenCompraComponent } from './_personaDetalle.component';
import { SelectItem } from 'primeng/api';
import { AdquisicionProveedorOrdenCompraComponent } from './_adquisicionProveedor.component';
import { Component, OnInit, AfterViewInit, Input, ViewChild, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { AccionesEditarComponent } from '@cima/util/shared/componentes/accionesEditar.componente';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovProveedorComponent } from '@cima/modulos/proveedores/lov/proveedor/componentes/lov.proveedor.component';
import { NgForm } from '@angular/forms';
import { SharedModule } from '@cima/util/shared/shared.module';
import { ListboxModule } from 'primeng/listbox';

@Component({
    selector: 'app-informacion-general-proveedor',
    templateUrl: '_informacionGeneral.html',
    standalone: true,
    imports: [SharedModule, LovProveedorComponent, ListboxModule]
})
export class InformacionGeneralOrdenCompraComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formularioUsuario', { static: false })
    public formularioUsuario: NgForm;

    @ViewChild(AccionesEditarComponent, { static: false })
    accionesEditar: AccionesEditarComponent;

    @ViewChild('lovTimpoComprobante', { static: false })
    public lovripocomprobantes: LovTipoComprobanteSustentoComponent;

    @ViewChild('lovProveedor', { static: false })
    public lovProveedores: LovProveedorComponent;

    @Input()
    ingresoordencompra: IngresoOrdenCompraComponent;

    @Input()
    detalle: PersonaDetalleOrdenCompraComponent;

    @Input()
    adquisicion: AdquisicionProveedorOrdenCompraComponent;

    @Input()
    orden: OrdenCompraComponent;

    mostrarDialogoNumComprobante = false;

    // true en creacion, se actualiza luego de la consulta
    // public mostrareditar = false;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];

    public lagenciastotal: any = [];

    public lagencias: SelectItem[] = [{ label: '...', value: null }];

    public ltiposustento: SelectItem[] = [{ label: '...', value: '...' }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'INFORMACIONGENERAL', true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init();
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        // No existe para el padre
    }

    actualizar() {
        // No existe para el padre
    }

    eliminar() {
        // No existe para el padre
    }

    cancelar() {
        // No existe para el padre
    }

    public selectRegistro(registro: any) {
        // No existe para el padre
    }

    consultar() {
        // No existe para el padre
    }

    public postQuery(resp: any) {
        if (this.estaVacio(resp.PROVEEDOR.ctipocontribuyente)) {
            this.mostrarMensajeError('PROVEEDOR NO TIENE ASIGNADO TIPO DE CONTRIBUYENTE ');
            this.ingresoordencompra.orden.registro.cpersonaproveedor = null;
            this.ingresoordencompra.orden.registro.mdatos.nproveedor = null;
            return;
        }
        this.ingresoordencompra.personaDetalleComponent.postQuery(resp);
        this.ingresoordencompra.adquisicionProveedorComponent.postQuery(resp);

        // Cuando se selecciona el proveedor se consulta la informacion, en el postQuery de cada componente se setea como validado los componentes que son formularios por lo que hay que
        // poner el false para que valide el ingreso de informacion
        this.ingresoordencompra.personaDetalleComponent.formvalidado = false;
        this.ingresoordencompra.adquisicionProveedorComponent.formvalidado = false;
        this.ingresoordencompra.orden.formvalidado = false;

        if (!this.estaVacio(this.ingresoordencompra.adquisicionProveedorComponent.registro.ctipocontribuyente)) {
            this.ingresoordencompra.consultaRetencionImpuestos(this.ingresoordencompra.adquisicionProveedorComponent.registro.ctipocontribuyente);
        }
    }

    grabar(): void {
        // No existe para el padre
    }

    public postCommit(resp: any) {
    }

    consultaInformacionProveedor() {
        let cpersonaproveedor = this.orden.registro.cpersonaproveedor;

        this.ingresoordencompra.orden.registro.cpersonaproveedor = cpersonaproveedor;
        this.ingresoordencompra.personaDetalleComponent.mfiltros.pk_cpersona = cpersonaproveedor;
        this.ingresoordencompra.adquisicionProveedorComponent.mfiltros.pk_cpersona = cpersonaproveedor;
        this.ingresoordencompra.personaDetalleComponent.fijarFiltrosConsulta();
        this.ingresoordencompra.adquisicionProveedorComponent.fijarFiltrosConsulta();

        const conPersonaDetalle = this.ingresoordencompra.personaDetalleComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.ingresoordencompra.personaDetalleComponent.alias, conPersonaDetalle);

        const conAdquisicionProveedor = this.ingresoordencompra.adquisicionProveedorComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.ingresoordencompra.adquisicionProveedorComponent.alias, conAdquisicionProveedor);

        super.consultar();
    }

    mostrarLovProveedor(): void {
        this.lovProveedores.showDialog();
    }

    fijarLovProveedorSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.orden.registro.cpersonaproveedor = reg.registro.cpersona;
            this.orden.registro.mdatos.nproveedor = reg.registro.nombre;

            this.consultaInformacionProveedor();
        }
    }

    mostrarLovTipoComprobante(): void {
        if (this.orden.registro.csustento === '...' || this.estaVacio(this.orden.registro.csustento)) {
            this.mostrarMensajeError('SUSTENTO TRIBUTARIO REQUERIDO');
            return;
        }
        this.limpiarMensajes();
        this.lovripocomprobantes.csustento = this.orden.registro.csustento;
        this.lovripocomprobantes.tipocomprobantefiltro = 'C';
        this.lovripocomprobantes.showDialog();
        this.lovripocomprobantes.consultar();
    }

    fijarLovTipoComprobanteSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.orden.registro.ctipocomprobante = reg.registro.pk.ctipocomprobante;
            this.orden.registro.mdatos.ntipocomprobante = reg.registro.mdatos.ntipocomprobante;
        }
    }

    mostrarIngresoNumComprobante() {
        this.mostrarDialogoNumComprobante = true;
        this.orden.registro.mdatos.numserie = null;
        this.orden.registro.mdatos.numcomprobante = null;
    }

    aceptarNumComprobante() {
        let numserie = this.orden.registro.mdatos.numserie;
        numserie = numserie.padStart(6, '0');
        let numcomprobante = this.orden.registro.mdatos.numcomprobante;
        numcomprobante = numcomprobante.padStart(9, '0');
        this.orden.registro.numcomprobante = numserie + numcomprobante;

        this.mostrarDialogoNumComprobante = false;
    }

    cancelarNumComprobante() {
        this.mostrarDialogoNumComprobante = false;
    }
}
