import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-cheques-devueltos',
    templateUrl: 'chequesDevueltos.html',
    standalone: true,
    imports: [SharedModule]
})
export class ChequesDevueltosComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    public editacheck = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TcajDevueltosFinancoop', 'CHEQUESFINANCOOP', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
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
    public ejecutarCons(event) {
        this.consultar();
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TcajCausalDevolucion', 'nombre', 'ncausaldevolucion', 'i.pk=t.causaldevolucion');
        consulta.cantidad = 50;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
        this.mfiltrosesp.ffinancoop = 'between ' + this.fechaToInteger(this.mcampos.finicio) + ' and ' + this.fechaToInteger(this.mcampos.ffin);
    }

    validaFiltrosConsulta(): boolean {
        if (this.estaVacio(this.mcampos.finicio) || this.estaVacio(this.mcampos.ffin)) {
            this.mostrarMensajeError('FILTROS REQUERIDOS');
            return false;
        }
        return super.validaFiltrosRequeridos();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }
    // Fin CONSULTA *********************


    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        // if (resp.cod === 'OK') {
        //     this.enproceso = false;
        //     this.consultar();
        // }
    }

    devolverConfirmar(): void {
        if (this.estaVacio(this.mcampos.finicio) || this.estaVacio(this.mcampos.ffin)) {
            this.mostrarMensajeError('FILTROS REQUERIDOS');
            return;
        }

        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.CLOTE = 'FINANCOOP-DEV-CONF';
        this.rqMantenimiento.cmodulo = 21;
        this.rqMantenimiento.ctransaccion = 14;
        this.rqMantenimiento.finicio = super.fechaToInteger(this.mcampos.finicio);
        this.rqMantenimiento.ffin = super.fechaToInteger(this.mcampos.ffin);
        // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
        super.grabar();
    }

}
