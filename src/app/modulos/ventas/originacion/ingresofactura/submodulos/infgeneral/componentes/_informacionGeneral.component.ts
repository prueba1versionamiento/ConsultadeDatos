import { IngresoFacturaComponent } from '../../../componentes/ingresoFactura.component';
import { ComprobanteComponent } from '../../comprobante/componentes/_comprobante.component';
import { PersonaDetalleComponent } from './_personaDetalle.component';
import { SelectItem } from 'primeng/api';
import { PersonaClienteComponent } from './_personaCliente.component';
import { Component, OnInit, AfterViewInit, Input, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AccionesEditarComponent } from '@cima/util/shared/componentes/accionesEditar.componente';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { LovClienteComponent } from '@cima/modulos/clientes/lov/cliente/componentes/lov.cliente.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-informacion-general-cliente',
    templateUrl: '_informacionGeneral.html',
    standalone: true,
    imports: [SharedModule, LovClienteComponent]
})
export class InformacionGeneralComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formularioUsuario', { static: false })
    public formularioUsuario: NgForm;

    @ViewChild(AccionesEditarComponent, { static: false })
    accionesEditar: AccionesEditarComponent;

    @ViewChild('lovClientes', { static: false })
    public lovClientes: LovClienteComponent;

    @Input()
    ingresofactura: IngresoFacturaComponent;

    @Input()
    personaDetalle: PersonaDetalleComponent;

    @Input()
    personaCliente: PersonaClienteComponent;

    @Input()
    comprobante: ComprobanteComponent;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];

    public lagenciastotal: any = [];

    public lagencias: SelectItem[] = [{ label: '...', value: null }];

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
        if (this.estaVacio(resp.CLIENTE.ctipocontribuyente)) {
            this.mostrarMensajeError('PROVEEDOR NO TIENE ASIGNADO TIPO DE CONTRIBUYENTE ');
            this.ingresofactura.comprobante.registro.cpersonacliente = null;
            this.ingresofactura.comprobante.registro.mdatos.npersona = null;
            return;
        }
        this.ingresofactura.personaDetalle.postQuery(resp);
        this.ingresofactura.personaCliente.postQuery(resp);

        // Cuando se selecciona el proveedor se consulta la informacion, en el postQuery de cada componente se setea como validado los componentes que son formularios por lo que hay que
        // poner el false para que valide el ingreso de informacion
        this.ingresofactura.personaDetalle.formvalidado = false;
        this.ingresofactura.personaCliente.formvalidado = false;
        this.comprobante.formvalidado = false;
    }

    grabar(): void {
        // No existe para el padre
    }

    public postCommit(resp: any) {
    }

    consultaInformacionCliente() {
        let cpersonacliente = this.comprobante.registro.cpersonacliente;

        this.ingresofactura.comprobante.registro.cpersonacliente = cpersonacliente;
        this.ingresofactura.personaDetalle.mfiltros.pk_cpersona = cpersonacliente;
        this.ingresofactura.personaCliente.mfiltros.pk_cpersona = cpersonacliente;
        this.ingresofactura.personaDetalle.fijarFiltrosConsulta();
        this.ingresofactura.personaCliente.fijarFiltrosConsulta();

        const conPersonaDetalle = this.ingresofactura.personaDetalle.crearDtoConsulta();
        this.addConsultaPorAlias(this.ingresofactura.personaDetalle.alias, conPersonaDetalle);

        const consCliente = this.ingresofactura.personaCliente.crearDtoConsulta();
        this.addConsultaPorAlias(this.ingresofactura.personaCliente.alias, consCliente);

        super.consultar();
    }

    mostrarLovCliente(): void {
        this.lovClientes.showDialog();
    }

    fijarLovCliente(reg: any): void {
        if (reg.registro !== undefined) {
            this.comprobante.registro.cpersonacliente = reg.registro.cpersona;
            this.comprobante.registro.mdatos.npersonacliente = reg.registro.nombre;
            this.consultaInformacionCliente();
        }
    }

    // mostrarLovTipoComprobante(): void {
    //     this.limpiarMensajes();
    //     this.lovtipocomprobante.mfiltrosigual.escomprobventa = true;
    //     this.lovtipocomprobante.mfiltrosigual.eselectronico = true;
    //     this.lovtipocomprobante.showDialog();
    //     this.lovtipocomprobante.consultar();
    // }

    // fijarLovTipoComprobante(reg: any): void {
    //     if (reg.registro !== undefined) {
    //         this.comprobante.registro.ctipocomprobante = reg.registro.pk;
    //         this.comprobante.registro.mdatos.ntipocomprobante = reg.registro.nombre;
    //     }
    // }
}
