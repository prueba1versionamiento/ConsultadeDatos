import { NgForm } from '@angular/forms';
import { ConfirmationService } from 'primeng/api';
import { Component, OnInit, AfterViewInit, ViewChild, Output, EventEmitter, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ConsultaComprobantesComponent } from './consultaComprobantes.component';

@Component({
    selector: 'app-comprobantes',
    template: '',
    standalone: true
})
export class ComprobantesComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @Input()
    principal: ConsultaComprobantesComponent;

    displayDialog = false;

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'TtrbComprobante', 'TTRBCOMPROBANTE', false, true)
        this.componentehijo = this;
    }

    ngOnInit(): void {
        super.init();
    }

    ngAfterViewInit() {
    }
    crearNuevo() {
        super.crearNuevo();
    }

    actualizar() {
        super.actualizar();
    }

    eliminar() {
        super.eliminar();
    }

    cancelar() {
        super.cancelar();
    }
    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    consultar() {
        this.principal.fijarFiltrosConsulta();

        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();

        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.frealcomprobante', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.ccompania=t.pk.ccompania and i.pk.csucursal=t.csucursal');
        consulta.addSubquery('TtrbTipoComprobante', 'nombre', 'ntipodocumento', 'i.pk=t.ctipocomprobante');
        consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'nestadosri', 'i.pk.ccatalogo=t.estadosriccat and i.pk.cdetalle=t.estadosricdet');
        consulta.addSubquery('TgenModulo', 'nombre', 'nmodulo', 'i.pk=t.cmodulo');
        consulta.addSubquery('TgenAgencia', 'cestablecimiento', 'cestablecimiento', 'i.pk.ccompania=t.ccompania and i.pk.csucursal=t.csucursal and i.pk.cagencia=t.cagencia');
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.ccompania=t.ccompania and i.pk.cpersona=t.cpersona');

        consulta.cantidad = 20;
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
        this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.mfiltrosesp.estadosricdet = `not in('AUT')`;
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    showDialog() {
        this.displayDialog = true;
    }
}
