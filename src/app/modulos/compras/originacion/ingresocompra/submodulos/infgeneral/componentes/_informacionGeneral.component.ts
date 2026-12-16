import { IngresoCompraComponent } from './../../../componentes/ingresoCompra.component';
import { LovTipoComprobanteSustentoComponent } from '@cima/modulos/compras/lov/tipocomprobantesustento/componentes/lov.tipoComprobanteSustento.component';
import { ComprobanteCompraComponent } from './../../comprobante/componentes/_comprobanteCompra.component';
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
import { LovOrdenCompraComponent } from '@cima/modulos/compras/lov/ordencompra/componentes/lov.ordenCompra.component';
import { LovEmpleadoComponent } from '@cima/modulos/talentohumano/lov/empleado/componentes/lov.empleado.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { ListboxModule } from 'primeng/listbox';
@Component({
    selector: 'app-informacion-general-proveedor',
    templateUrl: '_informacionGeneral.html',
    standalone: true,
    imports: [SharedModule, LovProveedorComponent, LovTipoComprobanteSustentoComponent, ListboxModule, LovOrdenCompraComponent, LovEmpleadoComponent]
})
export class InformacionGeneralComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formularioUsuario', { static: false })
    public formularioUsuario: NgForm;

    @ViewChild(AccionesEditarComponent, { static: false })
    accionesEditar: AccionesEditarComponent;

    @ViewChild('lovtipocomprobante', { static: false })
    public lovtipocomprobante: LovTipoComprobanteSustentoComponent;

    @ViewChild('lovProveedor', { static: false })
    public lovProveedores: LovProveedorComponent;

    @ViewChild(LovOrdenCompraComponent, { static: true })
    lovorden: LovOrdenCompraComponent;

    @ViewChild('lovFuncionarios', { static: false })
    public lovFuncionarios: LovEmpleadoComponent;

    @Input()
    ingresocompra: IngresoCompraComponent;

    @Input()
    detalle: PersonaDetalleComponent;

    @Input()
    adquisicion: AdquisicionProveedorComponent;

    @Input()
    comprobante: ComprobanteCompraComponent;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];

    public lagenciastotal: any = [];

    public lagencias: SelectItem[] = [{ label: '...', value: null }];

    public ltiposustento: SelectItem[] = [{ label: '...', value: null }];

    public lventanillastotal: any = [];
    public lventanillas: SelectItem[] = [{ label: "...", value: null }];

    mostrarDialogoNumComprobante = false;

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
            this.ingresocompra.comprobante.registro.cpersonaproveedor = null;
            this.ingresocompra.comprobante.registro.mdatos.npersona = null;
            return;
        }
        this.ingresocompra.personaDetalleComponent.postQuery(resp);
        this.ingresocompra.adquisicionProveedorComponent.postQuery(resp);

        // Cuando se selecciona el proveedor se consulta la informacion, en el postQuery de cada componente se setea como validado los componentes que son formularios por lo que hay que
        // poner el false para que valide el ingreso de informacion
        this.ingresocompra.personaDetalleComponent.formvalidado = false;
        this.ingresocompra.adquisicionProveedorComponent.formvalidado = false;
        this.comprobante.formvalidado = false;

        if (!this.estaVacio(this.ingresocompra.adquisicionProveedorComponent.registro.ctipocontribuyente)) {
            this.ingresocompra.consultaRetencionImpuestos(this.ingresocompra.adquisicionProveedorComponent.registro.ctipocontribuyente);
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
        this.ingresocompra.personaDetalleComponent.fijarFiltrosConsulta();
        this.ingresocompra.adquisicionProveedorComponent.fijarFiltrosConsulta();

        const conPersonaDetalle = this.ingresocompra.personaDetalleComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.ingresocompra.personaDetalleComponent.alias, conPersonaDetalle);

        const conAdquisicionProveedor = this.ingresocompra.adquisicionProveedorComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.ingresocompra.adquisicionProveedorComponent.alias, conAdquisicionProveedor);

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

            this.ingresocompra.retencion.selectRegistro(this.ingresocompra.retencion.registro);
            this.ingresocompra.retencion.registro.version = this.ingresocompra.retencion.versionRetencion;
            this.ingresocompra.retencion.actualizar();
            this.consultarValorAcumuladoProveedor();
        }
    }

    mostrarLovTipoComprobante(): void {
        if (this.comprobante.registro.csustento === '...' || this.estaVacio(this.comprobante.registro.csustento)) {
            this.mostrarMensajeError('SUSTENTO TRIBUTARIO REQUERIDO');
            return;
        }
        this.limpiarMensajes();
        this.lovtipocomprobante.csustento = this.comprobante.registro.csustento;
        this.lovtipocomprobante.tipocomprobantefiltro = 'C';
        this.lovtipocomprobante.showDialog();
        this.lovtipocomprobante.consultar();
    }

    fijarLovTipoComprobanteSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.comprobante.registro.ctipocomprobante = reg.registro.pk.ctipocomprobante;
            this.comprobante.registro.mdatos.ntipocomprobante = reg.registro.mdatos.ntipocomprobante;
        }
    }

    mostrarLovOrdenCompra(): void {
        this.lovorden.mfiltrosesp.cestadoorden = `IN('APR', 'FIN')`;
        this.lovorden.mfiltrosigual.cpersonaproveedor = this.comprobante.registro.cpersonaproveedor;
        this.lovorden.mfiltrosesp.cfacturacompra = 'is null';
        if (!this.lovorden.consulto) {
            this.lovorden.consultar();
        }
        this.lovorden.showDialog();
    }

    fijarLovOrdenCompra(reg: any): void {
        if (reg.registro !== undefined) {
            this.comprobante.registro.cordencompra = reg.registro.pk.cordencompra;
        }
    }

    encerarOrdenCompra() {
        this.comprobante.registro.cordencompra = null;
    }

    mostrarIngresoNumComprobante() {
        this.mostrarDialogoNumComprobante = true;
        this.comprobante.registro.mdatos.numserie = null;
        this.comprobante.registro.mdatos.numcomprobante = null;
    }

    aceptarNumComprobante() {
        let numserie = this.comprobante.registro.mdatos.numserie;
        numserie = numserie.padStart(6, '0');
        let numcomprobante = this.comprobante.registro.mdatos.numcomprobante;
        numcomprobante = numcomprobante.padStart(9, '0');
        this.comprobante.registro.numcomprobante = numserie + numcomprobante;

        this.mostrarDialogoNumComprobante = false;
    }

    cancelarNumComprobante() {
        this.mostrarDialogoNumComprobante = false;
    }

    mostrarLovFuncionario(): void {
        this.lovFuncionarios.showDialog();
    }

    fijarLovFuncionarioSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.comprobante.registro.mdatos.npersonaadministrador = reg.registro.nombre;
            this.comprobante.registro.cpersonaadministrador = reg.registro.cpersona;
        }
    }

    consultarValorAcumuladoProveedor(): any {
        this.encerarConsultaCatalogos();
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'CONMONTOTOTALPROVEEDOR';
        rqConsulta.cpersonaproveedor = this.comprobante.registro.cpersonaproveedor;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe({
                next: resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false });
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    if (resp.superamonto) {
                        this.mostrarMensajeWarn("EL PROVEEDOR: " + resp.cpersonaproveedor +
                            " MANTIENE UN VALOR ACUMULADO DE $ " + this.formatearMoneda(resp.montototalproveedor, 2, '.') +
                            " QUE EXCEDEN LOS 10 SALARIOS BÁSICOS EQUIVALENTE A $ " + this.formatearMoneda(resp.montomaximoproveedor, 2, '.'));
                    }
                },
                error: error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                }
            });
    }
}
