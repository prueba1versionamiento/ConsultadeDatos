import { PersonasRelacionComponent } from './../submodulos/personasRelacion/componentes/_personasRelacion.component';
import { FirmantesComponent } from './../submodulos/firmantes/componentes/_firmantes.component';
import { AcumulacionComponent } from './../../requisitos/submodulos/acumulacion/componentes/_acumulacion.component';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SolicitudComponent } from '../submodulos/_solicitud.component';
import { CondicionGiroComponent } from '../../ingreso/submodulos/condicionesgiro/componentes/_condicionesGiro.component';

import { environment } from 'src/environments/environment';
import { TramiteDatosComponent } from '@cima/modulos/bpm/util/tramitedatos/componentes/tramiteDatos.component';
import { SolicitudDatosComponent } from '../../ingreso/submodulos/solicituddatos/componentes/_solicitudDatos.component';


@Component({
    selector: 'app-cabecera',
    templateUrl: 'cabecera.html',
    standalone: false
})
export class CabeceraComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(SolicitudComponent, { static: true })
    solicitudComponente: SolicitudComponent;

    @ViewChild(CondicionGiroComponent, { static: true })
    condicionGiroComponent: CondicionGiroComponent;

    @ViewChild(FirmantesComponent, { static: true })
    firmantesComponent: FirmantesComponent;

    @ViewChild(TramiteDatosComponent, { static: true })
    tramiteDatosComponent: TramiteDatosComponent;

    @ViewChild(AcumulacionComponent, { static: true })
    acumulacionComponent: AcumulacionComponent;

    @ViewChild(PersonasRelacionComponent, { static: true })
    personasRelacionComponent: PersonasRelacionComponent;

    @ViewChild(SolicitudDatosComponent, { static: true })
    datos: SolicitudDatosComponent;

    public lproductos: any[] = [];
    constructor(router: Router, appService: AppService, public route: ActivatedRoute) {
        super(router, appService, 'ABSTRACT', 'SOLICITUDVISTA', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        // Primero asignar componentes antes de iniciar
        // this.componentebpm = this.bpmDatosComponent;
        // this.componentebpm.componenteprincipal = this.solicitudComponente;
        // this.componentebpm.esdocsporproducto = true;
        // this.rqMantenimiento.BPMALIASREGISTRO = this.solicitudComponente.alias;

        super.init(this.formFiltros, this.route);
    }

    ngAfterViewInit() {
        this.tramiteDatosComponent.initTramite(this.route, this.componentehijo, this.solicitudComponente);
        this.componentehijo.componenteprincipal = this.tramiteDatosComponent;
    }

    selectRegistro(registro: any) {
        // No existe para el padre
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

    // Inicia CONSULTA *********************
    consultar() {
        this.rqConsulta.csolicitud = this.mfiltros.pk;
        this.rqConsulta.CODIGOCONSULTA = 'VALIDAMAYOREDAD';
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta() {
        this.lconsulta = [];
        this.fijarFiltrosConsulta();
        // Consulta datos.
        const consultaSoli = this.solicitudComponente.crearDtoConsulta();
        this.addConsultaPorAlias(this.solicitudComponente.alias, consultaSoli);

        const consultaCondGiro = this.condicionGiroComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.condicionGiroComponent.alias, consultaCondGiro);

        const consultaFirmante = this.firmantesComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.firmantesComponent.alias, consultaFirmante);

        const consultaAcumula = this.acumulacionComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.acumulacionComponent.alias, consultaAcumula);

        const conPerRelacion = this.personasRelacionComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personasRelacionComponent.alias, conPerRelacion);

        const mfiltroparametrosPaginaCMS = {};
        mfiltroparametrosPaginaCMS['pk.codigo'] = 'URL_PAGINA_CMS';
        const enlacePaginaCMS = super.crearConsulta('TvisParametros', 'N', 't.pk', mfiltroparametrosPaginaCMS, null);
        this.addConsultaPorAlias('ENLACEPAGINACMS', enlacePaginaCMS);

        const mfiltroparametrosBancaVirtual = {};
        mfiltroparametrosBancaVirtual['pk.codigo'] = 'URL_PAGINA_BANCA_VIRTUAL';
        const consultaParamDiaMaximoFactura = super.crearConsulta('TvisParametros', 'N', 't.pk', mfiltroparametrosBancaVirtual, null);
        this.addConsultaPorAlias('ENLACEBANCAVIRTUAL', consultaParamDiaMaximoFactura);

        const mfiltroparametroCertificado = {
            ' t.pk=': this.mfiltros.pk,
            ' t.cpersona =': 'to.cpersona',
            ' to.ctipoproducto =': 'tv.pk.ctipoproducto',
            ' to.cproducto =': 'tv.pk.cproducto',
            ' tv.escertaportacion =': 'true'
        };
        const certificado = super.crearConsulta('TvisProducto tv , TvisOperacion to , TvisSolicitud ', 'Y', 't.pk', null, mfiltroparametroCertificado);
        this.addConsultaPorAlias('CERTIFICADO', certificado);

        const productos = super.crearConsulta('TvisProducto', 'Y', 't.nombre', null, null);
        productos.cantidad = 100;
        this.addConsultaPorAlias('PRODUCTOS', productos);

        const conDatos = this.datos.crearDtoConsulta();
        this.addConsultaPorAlias(this.datos.alias, conDatos);
    }

    private fijarFiltrosConsulta() {
        // El componente de BPM llena la variable mfiltros del componenteprincipal
        this.mcampos.csolicitud = this.mfiltros.pk;
        this.solicitudComponente.fijarFiltrosConsulta(this.mcampos.csolicitud);
        this.condicionGiroComponent.fijarFiltrosConsulta(this.mcampos.csolicitud);
        this.firmantesComponent.fijarFiltrosConsulta(this.mcampos.csolicitud);
        this.acumulacionComponent.fijarFiltrosConsulta(this.mcampos.csolicitud);
        this.personasRelacionComponent.fijarFiltrosConsulta(this.mcampos.csolicitud);
        this.datos.mfiltros.pk = this.mcampos.csolicitud;
        this.datos.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        return this.solicitudComponente.validaFiltrosRequeridos();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.personasRelacionComponent.esmayoredad = resp.esmayordeedad;
        this.personasRelacionComponent.tipopersona = resp.TVISSOLICITUD.mdatos.tipodepersona;
        this.personasRelacionComponent.mcampos.cpersona = resp.TVISSOLICITUD.cpersona;

        this.solicitudComponente.postQuery(resp);
        this.condicionGiroComponent.postQuery(resp);
        this.acumulacionComponent.postQuery(resp);
        this.firmantesComponent.postQuery(resp);
        this.personasRelacionComponent.postQuery(resp);
        this.datos.postQuery(resp);

        if (this.acumulacionComponent.lregistros.length > 0) {
            this.solicitudComponente.escuentaacumulacion = true;
        }

        if (!this.estaVacio(this.solicitudComponente.registro.pk)) {
            this.solicitudComponente.desabilita = true;

            // Llenar datos de producto para los documentos y consultar documentos
            this.tramiteDatosComponent.initDocumentosRequisitos(this.solicitudComponente);

        } else {
            this.solicitudComponente.desabilita = false;
        }
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.csolicitud = this.mcampos.csolicitud;
        //    super.addMantenimientoPorAlias(this.solicitudComponente.alias, this.solicitudComponente.getMantenimiento(1));
        this.rqMantenimiento = this.tramiteDatosComponent.previoGrabarTramite(this.rqMantenimiento);
        super.grabar({ baseurl: environment.ZIMA_TRAMITES_API });
    }

    public crearDtoMantenimiento() {
        // No existe para el padre
    }

    public postCommit(resp: any) {
        this.solicitudComponente.postCommit(resp);
        //this.solicitudComponente.descargarReporteResidenciaFiscal();
        this.tramiteDatosComponent.procesarPostCommit(resp);
    }

}
