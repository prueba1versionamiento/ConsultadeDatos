import { Component, OnInit, AfterViewInit, ViewChild, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { AutofocusDirective } from '@cima/util/componentes/directivas/autofocus.directive';

@Component({
    selector: 'app-lov-ventanillas-extension',
    templateUrl: 'lov.ventanillasextension.html',
    standalone: true,
    imports: [SharedModule, AutofocusDirective],
})
export class LovVentanillasExtensionComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @Output() eventoLov = new EventEmitter();

    displayLov = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TgenVentanillaExtension', 'LOVVENTANILLAEXTENSION', false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.registro.optlock = 0;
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

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cventanillaextension', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.csucursal = t.pk.csucursal and i.pk.ccompania = t.pk.ccompania');
        consulta.addSubquery('TgenAgencia', 'nombre', 'nagencia', 'i.pk.cagencia = t.pk.cagencia and i.pk.csucursal = t.pk.csucursal and i.pk.ccompania = t.pk.ccompania');
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'nresponsable', 'i.pk.cpersona = t.cpersonajefe and i.pk.ccompania = t.pk.ccompania');
        consulta.cantidad = 80;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    /** Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);

    }

    public getConsulta(): Consulta {
        const consulta = super.getConsulta(this.alias);
        return consulta;
    }

    // Fin CONSULTA *********************

    seleccionaRegistro(evento: any) {
        this.eventoLov.emit({ registro: evento.data });
        // para oculatar el dialogo.
        this.displayLov = false;
    }

    showDialog() {
        this.displayLov = true;
    }



}
