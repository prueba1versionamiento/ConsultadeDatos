import { Component, OnInit, AfterViewInit, ViewChild, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { DocsPanelDocumentosComponent } from '../../../../documentos/util/docspaneldocumentos//componentes/docsPanelDocumentos.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { SelectButtonModule } from 'primeng/selectbutton';
import { DocsPanelDocumentosModule } from '@cima/modulos/documentos/util/docspaneldocumentos/docsPanelDocumentos.module';
import { PanelModule } from 'primeng/panel';


@Component({
    selector: 'app-bpm-datos',
    templateUrl: 'bpmDatos.html',
    standalone: true,
    imports: [SharedModule, SelectButtonModule, DocsPanelDocumentosModule, PanelModule]
})
export class BpmDatosComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(DocsPanelDocumentosComponent, { static: true })
    docsPanelDocumentosComponent: DocsPanelDocumentosComponent;

    @Output() eventoFin = new EventEmitter();

    public laccionestarea: SelectItem[] = [];

    public lcomentarios: any;

    public lnodos: any;

    public mostrarMonitor = false;

    public mostrarComentarios = false;

    public mostrarEjecucionTarea = false;

    public mostrarDocumentos = false;

    public esdocsporproducto = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'TAREADESCRIPCION', true, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        // Primero asignar componentes antes de iniciar
        this.componentedocs = this.docsPanelDocumentosComponent;
        this.componentedocs.esdocsporproducto = this.esdocsporproducto;
        super.init(this.formFiltros);

        // En BPM asignar el componente principal al documento
        this.componentedocs.componenteprincipal = this.componenteprincipal;
    }

    ngAfterViewInit() {
        this.docsPanelDocumentosComponent.esmodal = false;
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

    // Inicia CONSULTA *********************
    consultar() {
        // this.crearDtoConsulta();
        this.rqConsulta.CODIGOCONSULTA = 'TAREA-INFO';
        this.rqConsulta.cmodulo = '20';
        this.rqConsulta.ctransaccion = '14';
        this.rqConsulta.idtarea = this.mfiltros.pk_ctarea;

        super.consultar({ baseurl: environment.ZIMA_PROCESOS_API });
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.nombre', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TbpmDefinicionFlujo', 'nombre', 'nproceso', 'i.pk.cproceso=t.cproceso and i.pk.cbaseconocimiento=t.cbaseconocimiento');
        consulta.addSubquery('TgenModulo', 'nombre', 'nmodulo', 'i.pk=t.cmodulo');
        consulta.addSubquery('TbpmDefinicionFlujo', 'imagen', 'imagen', 'i.pk.cproceso=t.cproceso and i.pk.cbaseconocimiento=t.cbaseconocimiento');

        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        if (resp.cod !== 'OK') {
            return;
        }
        this.enproceso = false;

        // CAMBIAR A MANTENIMIENTO
        //this.consultaNodosActivos();


        this.laccionestarea = [];
        if (!this.estaVacio(this.registro.esaprobar) && this.registro.esaprobar) {
            this.laccionestarea.push({ label: 'APROBAR', value: 'A' });
        }
        if (!this.estaVacio(this.registro.esnegar) && this.registro.esnegar) {
            this.laccionestarea.push({ label: 'NEGAR', value: 'N' });
        }
        if (!this.estaVacio(this.registro.escorrecciones) && this.registro.escorrecciones) {
            this.laccionestarea.push({ label: 'CORRECCIONES', value: 'C' });
        }
    }

    mostrarMonitorBpm() {
        this.consultaNodosActivosMan();
        this.mostrarMonitor = true;
    }

    consultaNodosActivosMan() {
        const rqCMantenimiento: any = new Object();
        rqCMantenimiento.cflujo = this.registro.idflujo;
        rqCMantenimiento.cbaseconocimiento = this.registro.cbaseconocimiento;
        rqCMantenimiento.cmodulo = '20';
        rqCMantenimiento.ctransaccion = '14';

        this.appService.dtoServicios.ejecutarRestMantenimiento(rqCMantenimiento, { tabindex: this.tabindex, baseurl: environment.ZIMA_PROCESOS_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    this.lnodos = resp.NODOS;
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    // no utilizar ya que no actualiza la secuencia SESSIONINFO_ID_SEQ
    consultaNodosActivosNoUTILIZAR() {
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'FLUJO-NODOS';
        rqConsulta.cflujo = this.registro.idflujo;
        rqConsulta.cbaseconocimiento = this.registro.cbaseconocimiento;
        rqConsulta.cmodulo = '20';
        rqConsulta.ctransaccion = '14';

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_PROCESOS_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    this.lnodos = resp.NODOS;
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    consultaComentarios() {
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'BPM-COMENTARIOS-PROCESO';
        rqConsulta.cflujo = this.registro.idflujo;
        rqConsulta.cbaseconocimiento = this.registro.cbaseconocimiento;
        rqConsulta.cmodulo = '20';
        rqConsulta.ctransaccion = '15';

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_PROCESOS_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    this.lcomentarios = resp.COMENTARIOS;
                    this.mostrarComentarios = true;
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    public mostrarDocumentosPorTarea() {
        this.componentedocs.mostrarDocsProceso = false;
        this.mostrarDocumentos = true;
    }

    public mostrarDocumentosPorProceso() {
        this.componentedocs.mostrarDocsProceso = true;
        this.mostrarDocumentos = true;
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }

    public confirmarEjecucionTarea() {
        this.componenteprincipal.ejecutabpm = true;
        this.componenteprincipal.bpmresultadotarea = this.bpmresultadotarea;
        this.componenteprincipal.bpmcomentario = this.bpmcomentario;
        this.mostrarEjecucionTarea = false;
        this.eventoFin.emit({ resultado: true });
    }

    public cancelarEjecucionTarea() {
        this.componenteprincipal.ejecutabpm = false;
        this.bpmresultadotarea = null;
        this.bpmcomentario = null;
        this.componenteprincipal.bpmresultadotarea = null;
        this.componenteprincipal.bpmcomentario = null;
        this.mostrarEjecucionTarea = false;
        this.eventoFin.emit({ resultado: false });
    }

    public llamarBuzon() {
        const queryParams = { bpmtareacompleta: JSON.stringify({ idflujo: this.componenteprincipal.idflujo, idtarea: this.componenteprincipal.idtarea }) };
        this.appService.cargarBuzon(null, this.tabid, queryParams);
    }

}
