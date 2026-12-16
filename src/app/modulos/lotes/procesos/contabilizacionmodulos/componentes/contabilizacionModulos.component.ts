import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { ProgressBarModule } from 'primeng/progressbar';
import { DataViewModule } from 'primeng/dataview';
import { PanelModule } from 'primeng/panel';


@Component({
    selector: 'app-contabilizacion-accrual',
    templateUrl: 'contabilizacionModulos.html',
    standalone: true,
    imports: [SharedModule, ProgressBarModule, DataViewModule, PanelModule],
})
export class ContabilizacionModulosComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    public lotefinalizado = true;

    public numejecucion = null;
    private fccontabilizacion = null;

    public lprogreso = null;

    private interval = null;

    public errordependencialotes = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TloteModuloTareas', 'LOTEMODTAREAS', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
    }

    actualizar() {
    }

    eliminar() {
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.mcampos.nmodulo = 'LOTES';
        this.mcampos.ntransaccion = 'CONTABILIZACIÓN AUTOMATICA MÓDULOS';
        this.mfiltrosigual.pk_clote = 'CONTABILIZACION';
        this.mfiltros.activo = true;
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 'ordenmod, t.orden', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.cantidad = 100;
        consulta.addSubquery('TloteModulo', 'orden', 'ordenmod', 'i.pk.cmodulo = t.pk.cmodulo and i.pk.clote = t.pk.clote');
        consulta.addSubquery('TgenModulo', 'nombre', 'nmodulo', 'i.pk = t.pk.cmodulo');
        consulta.addSubquery('TloteTareas', 'nombre', 'ntarea', 'i.pk.cmodulo = t.pk.cmodulo and i.pk.ctarea = t.pk.ctarea');

        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.CLOTE = this.mfiltrosigual.pk_clote;
        // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
        super.grabar();
    }

    ejecutarsinvalidaciones(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.CLOTE = this.mfiltrosigual.pk_clote;
        this.rqMantenimiento.ejecutarsinvalidar = true;
        super.grabar();
    }

    public crearDtoMantenimiento() {
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        if (resp.cod === 'OK') {
            this.numejecucion = resp.numejecucion;
            this.fccontabilizacion = resp.fccontabilizacion;
            this.lotefinalizado = false;
            this.consultaProgreso();
        }
        if (resp.cod === 'LOT-0002') {
            this.errordependencialotes = true;
        }
    }

    public consultaProgreso() {
        this.interval = setInterval(() => {
            this.consultaProgresoLote();
        }, 8000);
    }

    private consultaProgresoLote() {
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'PROGLOTE';
        rqConsulta.clote = this.mfiltros.pk_clote;
        rqConsulta.numejecucion = this.numejecucion;
        rqConsulta.fejecucion = this.fccontabilizacion;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API, loading: false })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        clearInterval(this.interval);
                        this.lotefinalizado = true;
                        return;
                    }
                    this.lprogreso = resp.PROGRESO;
                    let finaliza = true;
                    for (const i in this.lprogreso) {
                        if (this.lprogreso.hasOwnProperty(i)) {
                            const item = this.lprogreso[i];
                            if ((item['estado'] !== 'F')) {
                                finaliza = false;
                            }
                        }
                    }
                    if (finaliza) {
                        clearInterval(this.interval);
                        this.lotefinalizado = true;
                    }
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

}
