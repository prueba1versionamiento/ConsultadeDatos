import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { Archivo, BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { DocsTransaccionComponent } from '@cima/modulos/documentos/util/docstransaccion/componentes/docsTransaccion.component';
import { LovOperacionPlazoComponent } from '@cima/modulos/plazo/lov/operacion/componentes/lov.operacionPlazo.component';
import { DatosGeneralesComponent } from '../tab/datosgenerales/componentes/_datosGenerales.component';
import { SolicitudComponent } from '../tab/datosgenerales/componentes/_solicitud.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { DocsTransaccionModule } from '@cima/modulos/documentos/util/docstransaccion/docsTransaccion.module';

@Component({
    selector: 'app-docs-plazo',
    templateUrl: 'documentosOpePlazo.html',
    standalone: true,
    imports: [SharedModule, LovOperacionPlazoComponent, DocsTransaccionModule, LovPersonasComponent, SolicitudComponent, DatosGeneralesComponent],
})
export class DocumentosOpePlazoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(LovOperacionPlazoComponent, { static: false })
    private lovOperacion: LovOperacionPlazoComponent;

    @ViewChild(DatosGeneralesComponent, { static: true })
    datosGeneralesComponent: DatosGeneralesComponent;

    @ViewChild(SolicitudComponent, { static: true })
    solicitudComponent: SolicitudComponent;

    @ViewChild(DocsTransaccionComponent, { static: true })
    docsportransaccion: DocsTransaccionComponent;


    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TplaOperacion', 'TPLAOPERACION', true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);

        this.componentedocs = this.docsportransaccion;
        this.componentedocs.cmodulodocs = 6;
        this.componentedocs.ctransacciondocs = 40;
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        //
    }

    actualizar() {
        //
    }

    eliminar() {
        //
    }

    cancelar() {
        //
    }

    public selectRegistro(registro: any) {
        //
    }

    consultar() {
        this.crearDtoConsulta();

        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'N', '', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        this.addConsulta(consulta);

        this.solicitudComponent.consultar();

        return consulta;
    }

    private fijarFiltrosConsulta() {
        this.solicitudComponent.mfiltros.coperacion = this.mfiltrosigual.pk;
        this.solicitudComponent.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);

        this.componentedocs.valoridrelacionado = this.registro.pk;
        this.componentedocs.consultarDocumentos();
    }

    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento

        super.grabar();
    }

    public postCommit(resp: any) {
        //super.postCommitEntityBean(resp);
    }

    public consultarDatosOperacion() {
        this.mcampos.nombre = null;
        this.mcampos.cpersona = null;
        this.mcampos.cmoneda = null;

        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'CONSULTAOPERACIONPLAZO';
        rqConsulta.coperacion = this.mfiltrosigual.pk;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.msgs = [];
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    this.mcampos.nombre = resp.OPERACION[0].n_persona;
                    this.mcampos.cpersona = resp.OPERACION[0].cpersona;
                    this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
                    this.consultar();
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    mostrarLovPersona(): void {
        this.lovPersonas.showDialog();
    }

    fijarLovPersonaSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.nombre = reg.registro.nombre;
            this.mcampos.identificacion = reg.registro.identificacion;
            this.lovOperacion.mfiltros.cpersona = this.mcampos.cpersona;
            this.lovOperacion.consultar();
            this.lovOperacion.showDialog();
        }
    }

    mostrarLovOperacion(): void {
        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
            return;
        }
        this.lovOperacion.mfiltros.cpersona = this.mcampos.cpersona;
        this.lovOperacion.showDialog();
    }

    fijarLovOperacionSelec(reg: any): void {
        this.limpiarMensajes();
        this.mfiltrosigual.pk = reg.registro.coperacion;

        this.consultar();
    }
}
