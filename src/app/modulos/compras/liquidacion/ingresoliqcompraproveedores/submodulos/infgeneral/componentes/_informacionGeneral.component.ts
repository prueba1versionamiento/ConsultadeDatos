import { ComprobanteCompraComponent } from '@cima/modulos/compras/liquidacion/ingresoliqcompraproveedores/submodulos/comprobante/componentes/_comprobanteCompra.component';
import { DireccionProveedorComponent } from './_direccionTributariaProveedor.component';
import { IngresoLiqCompraProveedoresComponent } from '../../../componentes/ingresoLiqCompraProveedores.component';
import { LovTipoComprobanteSustentoComponent } from '@cima/modulos/compras/lov/tipocomprobantesustento/componentes/lov.tipoComprobanteSustento.component';
import { PersonaDetalleComponent } from './_personaDetalle.component';
import { SelectItem } from 'primeng/api';
import { AdquisicionProveedorComponent } from './_adquisicionProveedor.component';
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
    imports: [SharedModule, LovProveedorComponent, LovTipoComprobanteSustentoComponent, ListboxModule]
})
export class InformacionGeneralComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formularioUsuario', { static: false })
    public formularioUsuario: NgForm;

    @ViewChild(AccionesEditarComponent, { static: false })
    accionesEditar: AccionesEditarComponent;

    @ViewChild('lovProveedor', { static: false })
    public lovProveedores: LovProveedorComponent;

    @ViewChild('lovTimpoComprobante', { static: false })
    public lovtipocomprobantes: LovTipoComprobanteSustentoComponent;

    @Input()
    ingresocompra: IngresoLiqCompraProveedoresComponent;

    @Input()
    detalle: PersonaDetalleComponent;

    @Input()
    adquisicion: AdquisicionProveedorComponent;

    @Input()
    comprobante: ComprobanteCompraComponent;

    @Input()
    direccionproveedor: DireccionProveedorComponent;

    mostrarDialogoNumComprobante = false;

    // true en creacion, se actualiza luego de la consulta
    // public mostrareditar = false;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];

    public lagenciastotal: any = [];

    public lagencias: SelectItem[] = [{ label: '...', value: null }];

    public ltiposustento: SelectItem[] = [{ label: '...', value: null }];

    public lventanillastotal: any = [];
    public lventanillas: SelectItem[] = [{ label: "...", value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'INFORMACIONGENERAL', true);
    }

    ngOnInit() {
        this.componentehijo = this;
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

    // Inicia CONSULTA *********************
    consultar() {
        // No existe para el padre
    }
    // Fin CONSULTA *********************
    /**Se llama automaticamente luego de ejecutar una consulta. */

    public postQuery(resp: any) {
        if (this.estaVacio(resp.PROVEEDOR.ctipocontribuyente)) {
            this.mostrarMensajeError('PROVEEDOR NO TIENE ASIGNADO TIPO DE CONTRIBUYENTE ');
            this.ingresocompra.comprobante.registro.cpersonaproveedor = null;
            this.ingresocompra.comprobante.registro.mdatos.npersona = null;
            return;
        }
        this.ingresocompra.personaDetalleComponent.postQuery(resp);
        this.ingresocompra.adquisicionProveedorComponent.postQuery(resp);
        this.ingresocompra.direccionproveedor.postQuery(resp);

        // Cuando se selecciona el proveedor se consulta la informacion, en el postQuery de cada componente se setea como validado los componentes que son formularios por lo que hay que
        // poner el false para que valide el ingreso de informacion
        this.ingresocompra.personaDetalleComponent.formvalidado = false;
        this.ingresocompra.adquisicionProveedorComponent.formvalidado = false;
        this.comprobante.formvalidado = false;

        if (!this.estaVacio(this.ingresocompra.adquisicionProveedorComponent.registro.ctipocontribuyente)) {
            this.ingresocompra.consultaRetencionImpuestos(this.ingresocompra.adquisicionProveedorComponent.registro.ctipocontribuyente);
        }

        this.comprobante.registro.tiporegimenextccat = 9417;
        this.comprobante.registro.tiporegimenextcdet = null;
        this.comprobante.registro.extconveniodobletributacion = false;
        this.comprobante.registro.extsujetoaretencion = false;
        if (this.ingresocompra.direccionproveedor.lregistros.length >= 1) {
            this.comprobante.selectRegistro(this.comprobante.registro);
            let direcciontributaria = this.ingresocompra.direccionproveedor.lregistros[0];

            this.comprobante.registro.tiporegimenextccat = 9417;
            this.comprobante.registro.tiporegimenextcdet = direcciontributaria.tiporegimenextcdet;
            this.comprobante.registro.extconveniodobletributacion = direcciontributaria.extconveniodobletributacion;
            this.comprobante.registro.extsujetoaretencion = direcciontributaria.extsujetoaretencion;

            this.comprobante.registro.ctipopago = 1;
            if (!this.estaVacio(direcciontributaria.cpais) && direcciontributaria.cpais != 'EC') {
                this.comprobante.registro.ctipopago = 2;
            }

            this.comprobante.actualizar();
        }
    }

    grabar(): void {
        // No existe para el padre
    }

    public postCommit(resp: any) {
    }

    consultaInformacionProveedor() {
        let cpersonaproveedor = this.comprobante.registro.cpersonaproveedor;

        this.ingresocompra.comprobante.registro.cpersonaproveedor = cpersonaproveedor;
        this.ingresocompra.personaDetalleComponent.mfiltros.pk_cpersona = cpersonaproveedor;
        this.ingresocompra.adquisicionProveedorComponent.mfiltros.pk_cpersona = cpersonaproveedor;
        this.ingresocompra.direccionproveedor.mfiltrosigual.pk_cpersona = cpersonaproveedor;
        this.ingresocompra.direccionproveedor.mfiltrosigual.esdirecciontributaria = true;

        this.ingresocompra.personaDetalleComponent.fijarFiltrosConsulta();
        this.ingresocompra.adquisicionProveedorComponent.fijarFiltrosConsulta();
        this.ingresocompra.direccionproveedor.fijarFiltrosConsulta();

        const conPersonaDetalle = this.ingresocompra.personaDetalleComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.ingresocompra.personaDetalleComponent.alias, conPersonaDetalle);

        const conAdquisicionProveedor = this.ingresocompra.adquisicionProveedorComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.ingresocompra.adquisicionProveedorComponent.alias, conAdquisicionProveedor);

        const conDireccionProveedor = this.ingresocompra.direccionproveedor.crearDtoConsulta();
        this.addConsultaPorAlias(this.ingresocompra.direccionproveedor.alias, conDireccionProveedor);

        super.consultar();
    }

    mostrarLovProveedor(): void {
        this.lovProveedores.showDialog();
    }

    fijarLovProveedorSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.comprobante.registro.cpersonaproveedor = reg.registro.cpersona;
            this.comprobante.registro.mdatos.npersona = reg.registro.nombre;
            this.consultaInformacionProveedor();
        }
    }

    mostrarLovTipoComprobante(): void {
        if (this.comprobante.registro.csustento === '...' || this.estaVacio(this.comprobante.registro.csustento)) {
            this.mostrarMensajeError('SUSTENTO TRIBUTARIO REQUERIDO');
            return;
        }
        this.limpiarMensajes();
        this.lovtipocomprobantes.csustento = this.comprobante.registro.csustento;
        this.lovtipocomprobantes.tipocomprobantefiltro = 'C';
        this.lovtipocomprobantes.esliquidacioncompra = true;
        this.lovtipocomprobantes.showDialog();
        this.lovtipocomprobantes.eselectronico = true;
        this.lovtipocomprobantes.consultar();
    }

    fijarLovTipoComprobanteSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.comprobante.registro.ctipocomprobante = reg.registro.pk.ctipocomprobante;
            this.comprobante.registro.mdatos.ntipocomprobante = reg.registro.mdatos.ntipocomprobante;
        }
    }
}
