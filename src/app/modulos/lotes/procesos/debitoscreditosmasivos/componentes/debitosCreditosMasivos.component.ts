import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { ProgressBarModule } from 'primeng/progressbar';
import { PanelModule } from 'primeng/panel';
import { DataViewModule } from 'primeng/dataview';


@Component({
    selector: 'app-debitoscreditosmasivos',
    templateUrl: 'debitosCreditosMasivos.html',
    standalone: true,
    imports: [SharedModule, ProgressBarModule, DataViewModule, PanelModule],
})
export class DebitosCreditosMasivosComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    public lotefinalizado = true;

    public numejecucion = null;

    public lprogreso = null;

    private interval = null;

    public fingreso = null;
    public finicio = null;
    public ffin = null;
    public comentario = null;


    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TvisDebitosCreditosCabecera', 'DEBITOSCREDITOS', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.mcampos.nmodulo = 'LOTES';
        if (this.tran == 16) {
            this.mcampos.ntransaccion = 'DEBITOS CREDITOS MASIVOS LEVANTAMIENTO BLOQUEO';
            this.mcampos.clote = 'DEB-CRED-MASIVOS-LEV-BLOQUEO';
        } else {
            this.mcampos.ntransaccion = 'DEBITOS CREDITOS MASIVOS';
            this.mcampos.clote = 'DEBITOS-CREDITOS-MASIVOS';
        }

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
        if (this.estaVacio(this.fingreso)) {
            this.mostrarMensajeError(this.tran === 16 ? 'FECHA DE INICIO REQUERIDA' : 'FECHA DE PROCESO REQUERIDA');
            return;
        }
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.numerodebitocredito', this.mfiltros, this.mfiltrosesp);
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
        this.mfiltros.pk_fingreso = this.fechaToInteger(this.fingreso);
        this.mfiltrosesp.fejecucion = 'is null';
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
        if (this.estaVacio(this.fingreso)) {
            this.mostrarMensajeError(this.tran === 16 ? 'FECHA DE INICIO REQUERIDA' : 'FECHA DE PROCESO REQUERIDA');
            return;
        }

        if (this.tran == 16 && this.estaVacio(this.ffin)) {
            this.mostrarMensajeError('FECHA DE FIN REQUERIDA');
            return;
        }

        if (this.tran == 16 && this.estaVacio(this.comentario)) {
            this.mostrarMensajeError('COMENTARIO REQUERIDO');
            return;
        }


        if (!this.obtenerNumeroDebito()) {
            this.mostrarMensajeError('SELECCIONE UN SOLO REGISTRO A EJECUTAR');
            return;
        }

        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.CLOTE = this.mcampos.clote;

        this.rqMantenimiento.fejecucion = this.fechaToInteger(this.fingreso);
        this.rqMantenimiento.fingreso = this.fechaToInteger(this.fingreso);

        this.rqMantenimiento.finicio = this.fechaToInteger(this.finicio);
        this.rqMantenimiento.ffin = this.fechaToInteger(this.ffin);
        this.rqMantenimiento.comentarioaux = this.comentario;
        // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
        super.grabar({ multiplecommit: false });
    }

    public crearDtoMantenimiento() {
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        if (resp.cod === 'OK') {
            this.numejecucion = resp.numejecucion;
            this.lotefinalizado = false;
            this.consultaProgreso();
        }
    }

    obtenerNumeroDebito() {
        this.rqMantenimiento.numerodebitocredito = null;
        let masdeuno = false;
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                const item = this.lregistros[i];
                if (this.rqMantenimiento.numerodebitocredito !== null && item.mdatos.seleccionado) {
                    masdeuno = true;
                }
                if (!this.estaVacio(item.mdatos.seleccionado) && item.mdatos.seleccionado) {
                    this.rqMantenimiento.numerodebitocredito = item.pk.numerodebitocredito;
                }
            }
        }
        if (this.rqMantenimiento.numerodebitocredito === null || masdeuno) {
            return false;
        }
        return true;
    }

    public consultaProgreso() {
        this.interval = setInterval(() => {
            this.consultaProgresoLote();
        }, 8000);
    }

    private consultaProgresoLote() {
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'PROGLOTE';
        rqConsulta.clote = this.mcampos.clote;
        rqConsulta.numejecucion = this.numejecucion;
        rqConsulta.fejecucion = this.fechaToInteger(this.fingreso);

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
