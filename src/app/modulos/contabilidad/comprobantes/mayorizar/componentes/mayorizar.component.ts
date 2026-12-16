import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-mayorizar',
    templateUrl: 'mayorizar.html',
    standalone: true,
    imports: [SharedModule]
})
export class MayorizarComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    public faprini;

    public faprfin;

    public todos = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TconComprobante', 'COMPROBANTES', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
        this.faprini = this.fechaactual;
        this.faprfin = this.fechaactual;
    }

    crearNuevo() {
        //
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
        this.consultarConMensaje(false);
    }

    consultarConMensaje(acumulamsg = false) {
        this.acumularmensajes = acumulamsg;
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.faprueba', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.ccompania = t.pk.ccompania and i.pk.csucursal = t.csucursal');
        consulta.addSubquery('TgenAgencia', 'nombre', 'nagencia', 'i.pk.ccompania = t.pk.ccompania and i.pk.csucursal = t.csucursal and i.pk.cagencia = t.cagencia');
        consulta.cantidad = 2000;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
        this.mfiltrosesp.fcontable = 'between ' + this.fechaToInteger(this.faprini) + ' and ' + this.fechaToInteger(this.faprfin);
        this.mfiltrosesp.fcontable = this.mfiltrosesp.fcontable + " and t.pk.fcontable > (select fcierre from TconCierreDia)";
        this.mfiltrosigual.aprobado = true;
        this.mfiltrosigual.actualizosaldo = false;
        this.mfiltrosigual.anulado = false;
        this.mfiltrosigual.automatico = false;

        delete this.mfiltrosesp.anulado;
        if (!this.mfiltrosigual.anulado) {
            delete this.mfiltrosigual.anulado;
            this.mfiltrosesp.anulado = ' = false or anulado is null';
        }
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        const lccomprobantes = this.obtenerCodigosComprobantes();
        if (lccomprobantes.length <= 0) {
            this.mostrarMensajeError('COMPROBANTES NO SELECCIONADOS');
            return;
        }
        this.rqMantenimiento['LCOMPROBANTES'] = lccomprobantes;
        // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
        super.grabar();
    }

    obtenerCodigosComprobantes() {
        const lccomprobantes = [];
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                const item = this.lregistros[i];
                if (!this.estaVacio(item.mdatos.mayorizar) && item.mdatos.mayorizar) {
                    lccomprobantes.push(item.pk);
                }
            }
        }
        return lccomprobantes;
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        if (resp.cod === 'OK') {
            this.enproceso = false;
            this.consultarConMensaje(true);
        }
    }

    seleccionarTodos(event: any) {
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                this.lregistros[i].mdatos.mayorizar = this.todos;
            }
        }
    }
}
