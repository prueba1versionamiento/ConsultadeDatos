import { IngresoCompraReembolsoXmlComponent } from '../../../componentes/_ingresoCompraReembolsoXml.component';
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
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { ListboxModule } from 'primeng/listbox';

@Component({
    selector: 'app-informacion-general-proveedor',
    templateUrl: '_informacionGeneral.html',
    standalone: true,
    imports: [SharedModule, LovProveedorComponent, ListboxModule],
})
export class InformacionGeneralComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formularioUsuario', { static: false })
    public formularioUsuario: NgForm;

    @ViewChild(AccionesEditarComponent, { static: false })
    accionesEditar: AccionesEditarComponent;

    @ViewChild('lovProveedor', { static: false })
    public lovProveedores: LovProveedorComponent;

    @ViewChild(LovOrdenCompraComponent, { static: true })
    lovorden: LovOrdenCompraComponent;

    @Input()
    ingresocompra: IngresoCompraReembolsoXmlComponent;

    @Input()
    detalle: PersonaDetalleComponent;

    @Input()
    adquisicion: AdquisicionProveedorComponent;

    @Input()
    comprobante: ComprobanteCompraComponent;

    @ViewChild('lovintermediario', { static: false })
    public lovintermediario: LovPersonasComponent;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];

    public lagenciastotal: any = [];

    public lagencias: SelectItem[] = [{ label: '...', value: null }];

    public ltiposustento: SelectItem[] = [{ label: '...', value: null }];

    public lventanillastotal: any = [];
    public lventanillas: SelectItem[] = [{ label: "...", value: null }];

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
        }
    }

    mostrarLovIntermediario(): void {
        this.lovintermediario.showDialog();
    }

    fijarLovIntermediario(reg: any): void {
        if (reg.registro !== undefined) {
            this.comprobante.registro.cpersonaintermediario = reg.registro.cpersona;
            this.comprobante.registro.mdatos.npersonaintermediario = reg.registro.nombre;
        }
    }
}
