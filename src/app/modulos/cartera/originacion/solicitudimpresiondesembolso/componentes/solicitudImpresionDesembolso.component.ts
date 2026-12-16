import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { LovSolicitudesComponent } from '../../../lov/solicitudes/componentes/lov.solicitudes.component';

import { DatosGeneralesComponent } from '../submodulos/datosgenerales/componentes/_datosGenerales.component';
import { SolicitudComponent } from '../submodulos/datosgenerales/componentes/_solicitud.component';
import { DatosComponent } from '../submodulos/datosgenerales/componentes/_datos.component';

import { PersonasRelacionComponent } from '../../solicitudingreso/submodulos/personasrelacion/componentes/_personasRelacion.component';
import { SegurosComponent } from '../../solicitudingreso/submodulos/seguros/componentes/_seguros.component';
import { CuentasDebitoComponent } from '../../solicitudingreso/submodulos/cuentasdebito/componentes/_cuentasDebito.component';
import { GastosLiquidacionComponent } from '../../solicitudingreso/submodulos/gastosliquidacion/componentes/_gastosLiquidacion.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { GarantiasRelacionComponent } from '../../solicitudingreso/submodulos/garantiasrelacion/componentes/_garantiasRelacion.component';
import { LovOperacionCarteraComponent } from '@cima/modulos/cartera/lov/operacion/componentes/lov.operacionCartera.component';
import { TablaAmortizacionComponent } from '@cima/modulos/cartera/consultas/consultaoperacion/submodulos/tablaamortizacion/componentes/_tablaAmortizacion.component';
import { PersonasRelacionTratamientoDatosComponent } from '../../solicitudingreso/submodulos/personasrelaciontratamientodatos/componentes/_personasRelacionTratamientoDatos.component';
import { DocsTramitesComponent } from '@cima/modulos/documentos/util/docstramites/componentes/docsTramites.component';
import { ValidadorHuellaTramitesComponent } from '@cima/modulos/biometria/huella/util/validadorhuellatramites/validadorHuellaTramites.component';
import { CuestionarioSegDesgravamenComponent } from '../submodulos/datosgenerales/componentes/cuestionarioSegDesgravamen.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { TratamientoDatosComponent } from '@cima/modulos/personas/tratamientodatos/componentes/tratamientoDatos.component';
import { DocsTramitesModule } from '@cima/modulos/documentos/util/docstramites/docsTramites.module';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-solicitud-ingreso',
    templateUrl: 'solicitudImpresionDesembolso.html',
    standalone: true,
    imports: [SharedModule, ValidadorHuellaTramitesComponent,
        DatosGeneralesComponent, SolicitudComponent, DatosComponent, CuestionarioSegDesgravamenComponent, LovPersonasComponent, TablaAmortizacionComponent, PersonasRelacionComponent,
        SegurosComponent, CuentasDebitoComponent, GastosLiquidacionComponent, JasperModule, GarantiasRelacionComponent, LovOperacionCarteraComponent, TratamientoDatosComponent, PersonasRelacionTratamientoDatosComponent,
        DocsTramitesModule]
})
export class SolicitudImpresionDesembolsoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(LovSolicitudesComponent, { static: false })
    private lovSolicitudes: LovSolicitudesComponent;

    @ViewChild(LovOperacionCarteraComponent, { static: false })
    private lovOperacion: LovOperacionCarteraComponent;

    @ViewChild(DatosGeneralesComponent, { static: false })
    datosGeneralesComponent: DatosGeneralesComponent;

    @ViewChild(SolicitudComponent, { static: true })
    solicitudComponent: SolicitudComponent;

    @ViewChild(DatosComponent, { static: true })
    datosComponent: DatosComponent;

    @ViewChild(CuentasDebitoComponent, { static: false })
    cuentasDebitoComponent: CuentasDebitoComponent;

    @ViewChild(TablaAmortizacionComponent, { static: false })
    tablaAmortizacionComponent: TablaAmortizacionComponent;

    @ViewChild(GastosLiquidacionComponent, { static: false })
    gastosLiquidacionComponent: GastosLiquidacionComponent;

    @ViewChild(PersonasRelacionComponent, { static: false })
    personasRelacionComponent: PersonasRelacionComponent;

    @ViewChild(SegurosComponent, { static: false })
    segurosComponent: SegurosComponent;

    @ViewChild(CuestionarioSegDesgravamenComponent, { static: false })
    cuestionarioSegDesComponent: CuestionarioSegDesgravamenComponent;


    @ViewChild(GarantiasRelacionComponent, { static: true })
    garantias: GarantiasRelacionComponent;

    @ViewChild(ValidadorHuellaTramitesComponent, { static: true })
    validaHuellaTramiteComponent: ValidadorHuellaTramitesComponent;

    @ViewChild('authdeb', { static: false })
    public jasperauthdeb: JasperComponent;

    @ViewChild('authdon', { static: false })
    public jasperauthdon: JasperComponent;

    @ViewChild('tratdatos', { static: false })
    public tratdatos: JasperComponent;

    @ViewChild('score', { static: false })
    public score: JasperComponent;

    //Para manejar los nuevos reportes
    @ViewChild('tablapagos', { static: false })
    public tablapagos: DocsTramitesComponent;

    @ViewChild('pagareComponente', { static: false })
    public pagareComponente: DocsTramitesComponent;

    @ViewChild('liquidacionComponente', { static: false })
    public liquidacionComponente: DocsTramitesComponent;

    @ViewChild('licitudComponente', { static: false })
    public licitudComponente: DocsTramitesComponent;

    @ViewChild('solicitudComponente', { static: false })
    public solicitudComponente: DocsTramitesComponent;

    @ViewChild('seguroComponente', { static: false })
    public seguroComponente: DocsTramitesComponent;

    @ViewChild('tratamientoDatosComponente', { static: false })
    public tratamientoDatosComponente: DocsTramitesComponent;

    @ViewChild('contratoComponente', { static: false })
    public contratoComponente: DocsTramitesComponent;

    @ViewChild('pagaredosComponente', { static: false })
    public pagaredosComponente: DocsTramitesComponent;

    @ViewChild('asistenciamedicaComponente', { static: false })
    public asistenciamedicaComponente: DocsTramitesComponent;

    @ViewChild('notaDebitoComponente', { static: false })
    public notaDebitoComponente: DocsTramitesComponent;

    @ViewChild('aceptaObligacionComponente', { static: false })
    public aceptaObligacionComponente: DocsTramitesComponent;

    @ViewChild(PersonasRelacionTratamientoDatosComponent, { static: false })
    personaRelacionTratamientoDatosComponent: PersonasRelacionTratamientoDatosComponent;

    @ViewChild('controlesImpresion', { static: true }) divControlesImpresion: ElementRef;

    private csolicitud = 0;
    segurodesgrabamen = true;

    existeAhorroProgramado = false;
    fechaSeparacionBien = null;
    separacionbienes = false;
    fechaSeparacionBienParametro = null;
    mostrarLicitudFondos = false;
    private secuenciaDocumentoLicitud = 0;
    public fechaReporteLicitudActualizado = 0;
    public fechaReporteLicitudActualizado_v2 = 0;
    public codigoMensajeTratamientoDatos = 'IMPRESION_CREDITO_PARTICIPANTE';
    public mostrarDialogoTratamDatos = false;
    public mostrarReporteTratamientoDatos = false;
    public presentarMensajeErrorTratamientoDatos: boolean = true;
    datosTratamientoDatos: any = {
        cpersona: '',
        nombre: '',
        identificacion: ''
    };

    public tcaroperacion: any = {};

    public lregistroaux: any;

    public mostrarTabPersonaRelacionTratamientoDatos = true;
    public tipodepersona = 'N';
    public msjFaltaTratamientoDatos: any;

    public nproducto: string = "";
    escartera: boolean = true;
    //cdocumentoCarteraTratamiento: number = 1;
    cdocumentoCarteraTablaPagos: number = 2;
    cdocumentoCarteraLiquidacion: number = 5;
    cdocumentoCarteraLicitud: number = 6;
    cdocumentoCarteraSolicitud: number = 8;
    cdocumentoCarteraSeguro: number = 9;
    cdocumentoCarteraPagare: number = 10;
    cdocumentoCarteraContrato: number = 11;
    cdocumentoCarteraPagareDos: number = 14;
    cdocumentoCarteraTablaPagosV2: number = 15;
    cdocumentoAsistenciaMedica: number = 18;
    cdocumentoCarteraAceptacionObligacion: number = 21;
    cdocumentoCarteraNotaDebito: number = 22;

    public cdocumentotareaCDP: number = 14; //Consentimiento datos personales\
    public ctareaCDP = 0;

    //CONTROL DE REPORTES A PRESENTAR EN PANTALLA
    repTablaPagos: number = 1;
    repLiquidacion: number = 2;
    repLicitud: number = 3;
    repSolicitudNatural: number = 4;
    repSolicitudJuridico: number = 5;
    repPagare: number = 6;
    repContrato: number = 7;
    repCDP: number = 8;
    repSorteo: number = 9;
    repBoleto: number = 10;
    repCarteraSeguro: number = 11;
    repSolicitudDosNatural: number = 12;
    repSolicitudDosJuridico: number = 13;
    repSolicitudTresNatural: number = 14;
    repSolicitudTresJuridico: number = 15;
    repPagareDos: number = 17;
    repTablaPagosV2: number = 18;
    repAsistenciaMedica: number = 20;
    repAceptaObligacion: number = 21;
    repNotaDebito: number = 22;

    lreportesapertura: any[] = [];

    //PARAMETRO QUE INDICA EL PORCENTAJE DE COMPRESION DEL PDF
    porcentajeCompresion: string = null;
    alertService: any;
    verPagareDos: boolean = false;

    imprimirScore = false;


    constructor(router: Router, appService: AppService, public route: ActivatedRoute) {
        super(router, appService, 'ABSTRACT', 'CREASOLICITUDINGRESO', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros, this.route);
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
        this.datosGeneralesComponent.formeditable = true;
        this.datosGeneralesComponent.editarorg = true;
        this.mostrarTabPersonaRelacionTratamientoDatos = false;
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
    public consultar() {
        this.tcaroperacion.pk = null;
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta() {
        this.fijarFiltrosConsulta();
        // Consulta datos.

        const conSol = this.solicitudComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.solicitudComponent.alias, conSol);

        const conDatos = this.datosComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.datosComponent.alias, conDatos);

        const conDebitos = this.cuentasDebitoComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.cuentasDebitoComponent.alias, conDebitos);

        this.personasRelacionComponent.mfiltros.pk_csolicitud = this.csolicitud;
        const conPerRelacion = this.personasRelacionComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personasRelacionComponent.alias, conPerRelacion);

        this.segurosComponent.mfiltros.pk_csolicitud = this.csolicitud;
        const conSeguro = this.segurosComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.segurosComponent.alias, conSeguro);

        this.gastosLiquidacionComponent.mfiltros.pk_csolicitud = this.csolicitud;
        const conGastos = this.gastosLiquidacionComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.gastosLiquidacionComponent.alias, conGastos);

        this.garantias.mfiltros.pk_csolicitud = this.csolicitud;
        const conGarantias = this.garantias.crearDtoConsulta();
        this.addConsultaPorAlias(this.garantias.alias, conGarantias);

        const mfiltrosoperacion = {};
        mfiltrosoperacion['csolicitud'] = this.csolicitud;
        const consultaOpe = super.crearConsulta('TcarOperacion', 'N', 't.pk', mfiltrosoperacion, null);
        consultaOpe.addSubquery('TgenFrecuencia', 'nombre', 'nfrecuencia', 'i.pk = t.cfrecuecia');
        this.addConsultaPorAlias('TCAROPERACION', consultaOpe);

        const mfiltrosespa = {
            "t.pk.cpersona = ": "j.cpersona",
            "j.csolicitud = ": "'" + this.csolicitud + "'",
        };
        const ConsultaPersonaCartera = super.crearConsulta('TcarOperacion j , TperNatural ', 'N', 't.pk', null, mfiltrosespa);
        this.addConsultaPorAlias('PERNATURALCARTERA', ConsultaPersonaCartera);

        const mfiltroparametros = {};
        mfiltroparametros['pk.codigo'] = 'SEPARACIONBIENES-FAPLICACION';
        const consultaParam = super.crearConsulta('TcarParametros', 'N', 't.pk', mfiltroparametros, null);
        this.addConsultaPorAlias('FECHASEPARACIONBIENES', consultaParam);

        const mfiltroparametroslicitud = {};
        mfiltroparametroslicitud['pk.codigo'] = 'MONTOMAXIMOLAVADOACTIOS';
        const consultaParamMontoMaximo = super.crearConsulta('TgenParametros', 'N', 't.pk', mfiltroparametroslicitud, null);
        this.addConsultaPorAlias('MONTOLAVADOACTIVOS', consultaParamMontoMaximo);

        const mfiltrosoperacionLicitud = {
            "t.numerolicitud =": "tp.pk",
            "tp.csolicitud = ": "'" + this.csolicitud + "'"
        };
        const consultaLicitud = super.crearConsulta('TcarOperacion tp, TgenLicitudFondos ', 'Y', 't.numerolicitud', null, mfiltrosoperacionLicitud);
        this.addConsultaPorAlias('LICITUDFONDO', consultaLicitud);

        const mfiltroparam = {};
        mfiltroparam['pk.codigo'] = 'FCERTSEGURO';
        const consultaParamCert = super.crearConsulta('TcarParametros', 'N', 't.pk', mfiltroparam, null);
        this.addConsultaPorAlias('FECHACERTSEGURO', consultaParamCert);

        const mfiltroFechaGeneraSolicitud = {};
        mfiltroFechaGeneraSolicitud['pk.codigo'] = 'FECHAGENERASOLICITUD';
        const consGeneraSolicitud = super.crearConsulta('TcarParametros', 'N', 't.pk', mfiltroFechaGeneraSolicitud, null);
        this.addConsultaPorAlias('FGENERASOLICITUD', consGeneraSolicitud);

        const mfiltroFechaGeneraSolicitudActa48 = {};
        mfiltroFechaGeneraSolicitudActa48['pk.codigo'] = 'FGENERASOLICITUDACTA48';
        const consGeneraSolicitudActa48 = super.crearConsulta('TcarParametros', 'N', 't.pk', mfiltroFechaGeneraSolicitudActa48, null);
        this.addConsultaPorAlias('FGENERASOLICITUDACTA48', consGeneraSolicitudActa48);

        const mfiltroFechaPagareVDos = {};
        mfiltroFechaPagareVDos['pk.codigo'] = 'FGENERAPAGAREV2';
        const consFechaPagareVDos = super.crearConsulta('TcarParametros', 'N', 't.pk', mfiltroFechaPagareVDos, null);
        this.addConsultaPorAlias('FGENERAPAGAREV2', consFechaPagareVDos);

        const mfiltroTablaDos = {};
        mfiltroTablaDos['pk.codigo'] = 'FGENERATABLAV2';
        const consTablaDos = super.crearConsulta('TcarParametros', 'N', 't.pk', mfiltroTablaDos, null);
        this.addConsultaPorAlias('FGENERATABLAV2', consTablaDos);

        const mfiltrosespecialScore = {
            "t.pk = ": this.csolicitud
        };
        const ConsultaScore = super.crearConsulta('TcarSolicitudScore ', 'N', 't.pk', null, mfiltrosespecialScore);
        this.addConsultaPorAlias('SCORE', ConsultaScore);

        this.crearConsultaTratamientoDatos();

    }

    private fijarFiltrosConsulta() {
        // El componente de BPM llena la variable mfiltros del componenteprincipal
        // this.csolicitud = this.mfiltros.pk;

        this.solicitudComponent.mfiltros.pk = this.csolicitud;
        this.solicitudComponent.mfiltros.cpersona = this.mfiltros.cpersona;
        this.solicitudComponent.fijarFiltrosConsulta();

        this.datosComponent.mfiltros.pk = this.csolicitud;
        this.datosComponent.fijarFiltrosConsulta();

        this.cuentasDebitoComponent.mfiltros.pk_csolicitud = this.csolicitud;
        this.cuentasDebitoComponent.fijarFiltrosConsulta();

        this.personasRelacionComponent.mfiltros.pk_csolicitud = this.csolicitud;
        this.personasRelacionComponent.fijarFiltrosConsulta();

        this.segurosComponent.mfiltros.pk_csolicitud = this.csolicitud;
        this.segurosComponent.fijarFiltrosConsulta();

        this.gastosLiquidacionComponent.mfiltros.pk_csolicitud = this.csolicitud;
        this.gastosLiquidacionComponent.fijarFiltrosConsulta();

        this.garantias.mfiltros.pk_csolicitud = this.csolicitud;
        this.garantias.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        return this.solicitudComponent.validaFiltrosRequeridos() && this.datosComponent.validaFiltrosRequeridos()
            && this.cuentasDebitoComponent.validaFiltrosRequeridos() && this.personasRelacionComponent.validaFiltrosRequeridos()
            && this.segurosComponent.validaFiltrosRequeridos() && this.gastosLiquidacionComponent.validaFiltrosRequeridos() && this.garantias.validaFiltrosRequeridos();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.imprimirScore = false;
        this.validaHuellaTramiteComponent.cambioEstadoHuella(resp.TCARSOLICITUD.firmadigital);
        if (!this.validaHuellaTramiteComponent.pasaValidaciones()) return;

        // presentarMensajeErrorTratamientoDatos: variable para controlar que el mensaje de error de tratamiento
        // se dispare una sola ves al realizar una consulta para naturales
        this.presentarMensajeErrorTratamientoDatos = true;
        if (this.tipodepersona === 'N') {
            this.datosTratamientoDatos = {
                cpersona: this.mfiltros.cpersona,
                nombre: resp.TCARSOLICITUD.mdatos.npersona,
                identificacion: resp.TCARSOLICITUD.mdatos.identificacion
            }
            if ((resp.TPERTRAMIENTODATOS.length == 0 || resp.TPERTRAMIENTODATOS[0].esconsentimientobiometria == null) && (this.tran === 126)) {
                this.mostrarDialogoTratamDatos = true;
            }
            this.mostrarReporteTratamientoDatos = true;
            if (this.mostrarReporteTratamientoDatos && !(this.tran === 126)) {
                this.mostrarReporteTratamientoDatos = false;
            }
        } else {
            this.mostrarReporteTratamientoDatos = false;
        }
        this.mostrarLicitudFondos = false;
        this.existeAhorroProgramado = false;
        this.segurodesgrabamen = false;
        this.mcampos.fingreso = resp.TCARSOLICITUD.fingreso;
        this.mcampos.faprobacion = resp.TCAROPERACION.faprobacion;

        this.solicitudComponent.postQuery(resp);
        this.datosComponent.postQuery(resp);
        this.cuentasDebitoComponent.postQuery(resp);
        this.personasRelacionComponent.postQuery(resp);
        this.segurosComponent.postQuery(resp);
        this.gastosLiquidacionComponent.postQuery(resp);
        this.garantias.postQuery(resp);
        this.cuestionarioSegDesComponent.postQuery(resp);

        if (this.csolicitud !== 0) {
            this.editable = false;
        }
        this.mcampos.csolicitud = this.solicitudComponent.registro.pk;
        this.solicitudComponent.mfiltros.cpersona = this.solicitudComponent.registro.cpersona;
        this.solicitudComponent.mcampos.gastosliquidacion = this.gastosLiquidacionComponent.mcampos.totalgastos;
        this.solicitudComponent.mcampos.gastosfinanciar = this.gastosLiquidacionComponent.mcampos.totalfinanciar;
        this.datosComponent.mcampos.cpersona = this.solicitudComponent.registro.cpersona;
        this.cuentasDebitoComponent.mcampos.cpersona = this.solicitudComponent.registro.cpersona;
        this.personasRelacionComponent.mcampos.cpersona = this.solicitudComponent.registro.cpersona;
        this.segurosComponent.mcampos.cpersona = this.solicitudComponent.registro.cpersona;
        this.gastosLiquidacionComponent.mcampos.cpersona = this.gastosLiquidacionComponent.registro.cpersona;
        this.garantias.mcampos.cpersona = this.solicitudComponent.registro.cpersona;

        if (resp.cod === 'OK') {
            this.tcaroperacion = resp.TCAROPERACION;
            if (resp.TCARSOLICITUD.montocuentaacumulacion != undefined && resp.TCARSOLICITUD.montocuentaacumulacion != null && resp.TCARSOLICITUD.montocuentaacumulacion != "") {
                this.existeAhorroProgramado = true;
            } else {
                this.existeAhorroProgramado = false;
            }

            if (typeof (resp.PERNATURALCARTERA) != "undefined") {
                if (resp.PERNATURALCARTERA != null && typeof (resp.PERNATURALCARTERA.estadocivilcdetalle) != "undefined") {
                    this.mcampos.estadocivil = resp.PERNATURALCARTERA.estadocivilcdetalle;
                    this.fechaSeparacionBien = resp.PERNATURALCARTERA.fseparacionbienes;
                    this.separacionbienes = resp.PERNATURALCARTERA.separacionbienes == null ? false : resp.PERNATURALCARTERA.separacionbienes;
                    this.segurodesgrabamen = true;
                }
            }

            if (typeof (resp.FECHASEPARACIONBIENES) != "undefined") {
                if (typeof (resp.FECHASEPARACIONBIENES.texto) != "undefined") {
                    this.fechaSeparacionBienParametro = resp.FECHASEPARACIONBIENES.texto;
                }
            }

            if (typeof (resp.MONTOLAVADOACTIVOS) != "undefined") {
                if (resp.TCAROPERACION.monto >= resp.MONTOLAVADOACTIVOS.numero) {
                    this.mostrarLicitudFondos = true;
                }
            }

            if (typeof (resp.LICITUDFONDO) != "undefined") {
                if (resp.LICITUDFONDO != null && resp.LICITUDFONDO.length > 0) {
                    this.secuenciaDocumentoLicitud = resp.LICITUDFONDO[0].secuenciadocumentolicitud;
                    //Se comenta debido a que ahora todo obligadamente se sube a la nube
                    //this.lavado.grabadolicitudFondos = true;
                }
            }

            //Obtener el nombre del producto
            if (typeof (this.solicitudComponent.ltipoproducto) != "undefined") {
                this.nproducto = this.solicitudComponent.ltipoproducto.find((element) => element.value === this.solicitudComponent.registro.ctipoproducto)?.label ?? "";
            }

            if (resp.SCORE != null && typeof (resp.SCORE) != "undefined") {
                this.imprimirScore = true;
            }
            this.datosGeneralesComponent.fijarApoderado();
        }

        if (!this.estaVacio(resp.FECHACERTSEGURO)) {
            this.mcampos.fcertseguro = resp.FECHACERTSEGURO.numero;
        }
        if (!this.estaVacio(resp.FGENERASOLICITUD)) {
            this.mcampos.paramFechaSolicituNueva = resp.FGENERASOLICITUD.numero;
        }

        if (!this.estaVacio(resp.FGENERASOLICITUDACTA48)) {
            this.mcampos.paramFechaSolicitudNuevaActa48 = resp.FGENERASOLICITUDACTA48.numero;
        }

        if (!this.estaVacio(resp.FGENERAPAGAREV2)) {
            this.mcampos.paramFechaPagareV2 = resp.FGENERAPAGAREV2.numero;
            if (this.mcampos.faprobacion >= this.mcampos.paramFechaPagareV2) {
                this.verPagareDos = true;
            } else {
                this.verPagareDos = false;
            }
        }

        if (!this.estaVacio(resp.FGENERATABLAV2)) {
            this.mcampos.ftablados = resp.FGENERATABLAV2.numero;
        }

        this.tablaAmortizacionComponent.mfiltrosigual.coperacion = this.tcaroperacion.pk;
        this.tablaAmortizacionComponent.consultar();

        this.cuestionarioSegDesComponent.coperacion = this.tcaroperacion.pk;
        this.cuestionarioSegDesComponent.mcampos.cpersonaprincipal = this.tcaroperacion.cpersona;
        this.cuestionarioSegDesComponent.mcampos.npersona = this.mcampos.npersona
        this.cuestionarioSegDesComponent.consultar();

        this.consultarCatalogosAdicionales();
        this.manejaRespuestaTratamientoDatos(resp);
    }

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.coperacion = this.tcaroperacion.pk;
        this.rqMantenimiento.regenerartabla = true;
        if (!this.estaVacio(this.solicitudComponent.registro.mdatos.finiciopagos)) {
            this.rqMantenimiento.finiciopagos = this.fechaToInteger(this.solicitudComponent.registro.mdatos.finiciopagos);
        }

        super.grabar();
    }

    public crearDtoMantenimiento() {
        // No existe para el padre
    }

    validaGrabar() {
        return this.solicitudComponent.validaGrabar() && this.datosComponent.validaGrabar() &&
            this.cuentasDebitoComponent.validaGrabar() && this.personasRelacionComponent.validaGrabar() &&
            this.segurosComponent.validaGrabar() && this.garantias.validaGrabar();
    }

    public postCommit(resp: any) {
        if (resp.od == 'OK') {
            this.mcampos.csolicitud = resp.csolicitud;
            this.csolicitud = resp.csolicitud;
        }

        this.solicitudComponent.postCommit(resp, this.getDtoMantenimiento(this.solicitudComponent.alias));
        this.datosComponent.postCommit(resp, this.getDtoMantenimiento(this.datosComponent.alias));
        this.cuentasDebitoComponent.postCommit(resp, this.getDtoMantenimiento(this.cuentasDebitoComponent.alias));
        this.personasRelacionComponent.postCommit(resp, this.getDtoMantenimiento(this.personasRelacionComponent.alias));
        this.segurosComponent.postCommit(resp, this.getDtoMantenimiento(this.segurosComponent.alias));
        this.garantias.postCommit(resp, this.getDtoMantenimiento(this.garantias.alias));

        if (resp.cod == 'OK') {
            this.tablaAmortizacionComponent.consultar();
        }
    }

    mostrarLovPersona(): void {
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonaSelec(reg: any): void {
        if (reg.registro !== undefined) {

            this.mfiltros.cpersona = reg.registro.cpersona;
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;

            this.mcampos.nombre = reg.registro.nombre;
            this.csolicitud = 0;
            this.mcampos.csolicitud = null;

            this.validaHuellaTramiteComponent.fijarDatosPersona(reg.registro, false, 'consultar', false);
            this.tipodepersona = reg.registro.tp;

        }
    }

    mostrarLovOperacion(): void {
        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
            return;
        }
        this.lovOperacion.mfiltros.cestatus = 'APR';
        this.lovOperacion.mfiltrosesp.cusuarioapertura = `not in ('BDW')`
        this.lovOperacion.mfiltros.cpersona = this.mcampos.cpersona;
        this.lovOperacion.consultar();
        this.lovOperacion.showDialog();

    }

    fijarLovOperacionSelec(reg: any): void {
        this.mcampos.csolicitud = reg.registro.csolicitud;
        this.csolicitud = reg.registro.csolicitud;
        this.mcampos.fapertura = reg.registro.faper;
        this.consultar();
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const mfiltrosProd: any = { 'pk_cmodulo': 7 };
        const consultaProd = super.crearConsulta('TgenProducto', 'Y', 't.nombre', mfiltrosProd, {});
        consultaProd.cantidad = 100;
        this.addConsultaCatalogos('PRODUCTO', consultaProd, this.solicitudComponent.lproducto, super.llenaListaCatalogo, 'pk.cproducto');

        const mfiltrosTipoProd: any = { 'pk_cmodulo': 7 };
        const consultaTipoProd = super.crearConsulta('TcarProducto', 'Y', 't.nombre', mfiltrosTipoProd, {});
        consultaTipoProd.cantidad = 100;
        this.addConsultaCatalogos('TIPOPRODUCTO', consultaTipoProd, this.solicitudComponent.ltipoproducto, this.llenarTipoProducto, '', this.componentehijo);

        const consultaFrec = super.crearConsulta('TgenFrecuencia', 'Y', 't.nombre', {}, {});
        consultaFrec.cantidad = 100;
        this.addConsultaCatalogos('FRECUENCIAS', consultaFrec, this.solicitudComponent.lfrecuenciainteres, super.llenaListaCatalogo, 'pk');

        const consultaTipoTamortizacion = super.crearConsulta('TcarTipoTablaAmortizacion', 'Y', 't.nombre', {}, {});
        consultaTipoTamortizacion.cantidad = 100;
        this.addConsultaCatalogos('TIPOTABLAAMORTIZACION', consultaTipoTamortizacion, this.solicitudComponent.ltablaamortizacion, super.llenaListaCatalogo, 'pk');

        const consultaBaseCalculo = super.crearConsulta('TgenBaseCalculo', 'Y', 't.nombre', {}, {});
        consultaBaseCalculo.cantidad = 100;
        this.addConsultaCatalogos('BASECALCULO', consultaBaseCalculo, this.solicitudComponent.lbasecalculo, super.llenaListaCatalogo, 'pk');

        const mfiltrosClaseCred: any = { 'pk_ccatalogo': 207, 'activo': true };
        const consultaClaseCred = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', mfiltrosClaseCred, {});
        consultaClaseCred.cantidad = 50;
        this.addConsultaCatalogos('CLASECREDITO', consultaClaseCred, this.datosComponent.lclasecredito, super.llenaListaCatalogo, 'pk.cdetalle');

        const mfiltrosDestino: any = { 'pk_ccatalogo': 9366 };
        const consultaDestino = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', mfiltrosDestino, {});
        consultaDestino.cantidad = 50;
        this.addConsultaCatalogos('DESTINOFIN', consultaDestino, this.datosComponent.ldestinofinanciero, super.llenaListaCatalogo, 'pk.cdetalle');

        const consultaClaseGar = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, { pk_ccatalogo: 9380 });
        consultaClaseCred.cantidad = 50;
        this.addConsultaCatalogos('CLASEGARANTIA', consultaClaseGar, this.solicitudComponent.lclasegarantia, super.llenaListaCatalogo, 'pk.cdetalle');


        const consultaReporteConsulta = super.crearConsulta('TcarReportesApertura', 'Y', 't.pk', null, null, { pk_ctransaccion: this.tran, activo: 1 });
        consultaReporteConsulta.cantidad = 50;
        this.addConsultaCatalogos('REPORTESAPERTURA', consultaReporteConsulta, null, null);

        const mfiltrop = {};
        mfiltrop['pk.codigo'] = 'PORCENTAJE_COMPRESION_PDF';
        const consultaParam = super.crearConsulta('TgenParametros', 'N', 't.pk', mfiltrop, null);
        this.addConsultaCatalogos('PORCENCOMPRESION', consultaParam, null, null);


        const mfiltrosCuestionarioseg: any = {
            activo: true,
        };
        const consultaCuestionarioseg = super.crearConsulta('TcarPreguntaSeguroDesgravamen', 'Y', 't.orden', mfiltrosCuestionarioseg, {});
        consultaCuestionarioseg.cantidad = 10;
        this.addConsultaCatalogos('CUESTIONARIOSEGDESGRA', consultaCuestionarioseg, null, null);

        const valorParametro = { 'pk.codigo': 'FECHA_LICITUD_ACTUALIZACION' };
        const consultaParamFecha = super.crearConsulta('TgenParametros', 'N', 't.pk', null, null, valorParametro);
        this.addConsultaCatalogos('FECHAREPORTESLICITUD', consultaParamFecha, null, null);

        const valorParam = { 'pk.codigo': 'FECHA_LICITUD_ACTUALIZACION_V2' };
        const consultaParamFecha_v2 = super.crearConsulta('TgenParametros', 'N', 't.pk', null, null, valorParam);
        this.addConsultaCatalogos('FECHAREPORTESLICITUD_V2', consultaParamFecha_v2, null, null);

        this.ejecutarConsultaCatalogos();
    }

    public llenarTipoProducto(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
        this.componentehijo.solicitudComponent.ltipoproductototal = pListaResp;
    }

    consultarCatalogosAdicionales(): void {
        this.encerarConsultaCatalogos();

        const mfiltrosFrec: any = { pk_cmodulo: 7, pk_cproducto: this.solicitudComponent.registro.cproducto, pk_ctipoproducto: this.solicitudComponent.registro.ctipoproducto, activo: true };
        const consultaFrec = super.crearConsulta('TcarProductoFrecuencias', 'Y', 't.pk.cfrecuecia', null, null, mfiltrosFrec);
        consultaFrec.addSubquery('TgenFrecuencia', 'nombre', 'nfrecuencia', 'i.pk = t.pk.cfrecuecia');
        consultaFrec.cantidad = 100;
        this.addConsultaCatalogos('FRECUENCIAS', consultaFrec, this.solicitudComponent.lfrecuenciainteres, null, 'pk.cfrecuecia', this.componentehijo, true, 'mdatos.nfrecuencia');

        const mfiltrosDestinoFondos: any = { pk_cmodulo: 7, pk_cproducto: this.solicitudComponent.registro.cproducto, pk_ctipoproducto: this.solicitudComponent.registro.ctipoproducto };
        const consultaDestinoFondos = super.crearConsulta('TcarProductoDestinoFondos', 'Y', 't.nombre', mfiltrosDestinoFondos, {});
        consultaDestinoFondos.cantidad = 300;
        this.addConsultaCatalogos('DESTINOFONDOS', consultaDestinoFondos, this.datosComponent.ldestinofondos, super.llenaListaCatalogo, 'pk.cdestinofondos', this.componentehijo, true);

        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {
        this.cuestionarioSegDesComponent.postQueryCatalogos(resp);

        if (resp.FRECUENCIAS) {
            const lregistrosaux = [...this.solicitudComponent.lfrecuenciainteres];
            this.solicitudComponent.lfrecuenciainteres = lregistrosaux;
            this.solicitudComponent.lfrecuenciasproducto = resp.FRECUENCIAS;

            if (!this.estaVacio(this.solicitudComponent.registro.pk)) {
                this.solicitudComponent.actualizaFechaInicioFinFrecuencia();
            }
        }

        let reportesapertura = resp.REPORTESAPERTURA;
        if (reportesapertura && !this.estaVacio(reportesapertura)) {
            this.lreportesapertura = reportesapertura;
        }

        if (resp.PORCENCOMPRESION) {
            this.porcentajeCompresion = resp.PORCENCOMPRESION?.texto;
        }

        if (resp.FECHAREPORTESLICITUD) {
            this.fechaReporteLicitudActualizado = resp.FECHAREPORTESLICITUD?.numero;
        }

        if (resp.FECHAREPORTESLICITUD_V2) {
            this.fechaReporteLicitudActualizado_v2 = resp.FECHAREPORTESLICITUD_V2?.numero;
        }
    }

    descargarReporteAuthDebito(): void {
        this.jasperauthdeb.nombreReporteJasper = '7/autorizacion_debito.jasper';
        this.jasperauthdeb.nombreArchivo = 'AUTH_DEBITO_' + this.tcaroperacion.pk;

        // Agregar parametros
        this.jasperauthdeb.parametros.coperacion = this.tcaroperacion.pk;

        this.jasperauthdeb.generaReporteCore();
    }

    descargarReporteAuthDonacion(): void {
        this.jasperauthdon.nombreReporteJasper = '7/autorizacion_donacion.jasper';
        this.jasperauthdon.nombreArchivo = 'AUTH_DONACION_' + this.tcaroperacion.pk;

        // Agregar parametros
        this.jasperauthdon.parametros.coperacion = this.tcaroperacion.pk;

        this.jasperauthdon.generaReporteCore();
    }

    obtenernombredestinofinanciero() {
        let nombredestino = "";
        this.datosGeneralesComponent.datos.ldestinofinanciero.forEach(destinofinanciero => {
            if (destinofinanciero.value === this.datosGeneralesComponent.datos.registro.destfinancierocdetalle)
                nombredestino = destinofinanciero.label;
        });
        return nombredestino;
    }

    validarSeguroDesgravament(): boolean {
        let agregarReporte = true;
        if (this.solicitudComponent.registro.ctipoproducto === 11 && this.solicitudComponent.registro.clasegarantiacdetalle === 'GR') {
            agregarReporte = false;
        }
        if (this.solicitudComponent.registro.clasegarantiacdetalle === 'GP' || this.solicitudComponent.registro.clasegarantiacdetalle === 'GR') {
            agregarReporte = false;
        }
        return agregarReporte;
    }

    crearConsultaTratamientoDatos() {
        const conPersonaTratamientoDatos = super.crearConsulta('TperTratamientoDatos', 'Y', 't.pk.cpersona', { "pk_cpersona": this.mcampos.cpersona, "pk_ccompania": this.appService.dtoServicios.mradicacion.ccompania }, this.mfiltrosesp);
        this.addConsultaPorAlias("TPERTRAMIENTODATOS", conPersonaTratamientoDatos);

        const mfiltrosMensaje = {};
        mfiltrosMensaje['pk.codigo'] = this.codigoMensajeTratamientoDatos;
        const consultaMensajeError = super.crearConsulta('TgenParametros', 'N', 't.pk', mfiltrosMensaje, null);
        this.addConsultaPorAlias('MENSAJETRATAMIENTODATOS', consultaMensajeError);
    }

    mostrarReporteAutomaticamente() {
        this.descargarReporteTratamientoDeDatos();
    }

    public descargarReporteTratamientoDeDatos(): void {
        this.tratdatos.nombreReporteJasper = '3/consentimiento_proteccion_datospersonales.jasper';
        this.tratdatos.nombreArchivo = 'CONSENTIMIENTO_PROTECCION_DATOS_PERSONALES_' + this.tcaroperacion.cpersona;

        // Agregar parametros
        this.tratdatos.parametros.nproducto = this.nproducto;
        this.tratdatos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        this.tratdatos.parametros.cpersona = this.tcaroperacion.cpersona + '|long';
        this.tratdatos.parametros.ccompania = this.tcaroperacion.ccompania;

        this.tratdatos.generaReporteCore();
    }

    /**
     * Actualiza los registros en respuesta al evento emitido por el componente hijo _personaRelacion.
     * Para enviar al componete _personasRelacionTratamientoDatos, mostrar el tab debe de cumplir con las condiciones:
     * 1: La transaccion esta autorizado en manejar el tratamiento de datos
     * 2: El socio del credito sea Natural
     */
    actualizarRegistroAuxiliar(lregistroauxevent: any) {
        if (this.tipodepersona === 'N' && (this.tran === 126)) {
            this.mostrarTabPersonaRelacionTratamientoDatos = true;
            this.lregistroaux = lregistroauxevent;
        } else {
            this.mostrarTabPersonaRelacionTratamientoDatos = false;
            this.verificarImpresion("OK");
        }
    }

    manejaRespuestaTratamientoDatos(resp: any) {
        this.msjFaltaTratamientoDatos = resp.MENSAJETRATAMIENTODATOS !== null && resp.MENSAJETRATAMIENTODATOS !== undefined ? resp.MENSAJETRATAMIENTODATOS.texto : '';
    }

    /**
     * Metodo que permite controlar la seccion de Impresion documentos sea accesible unicamente
     * si todos los involucrados tienen el tratamiento de datos en caso de que la persona del credito sea Natural
     *
     * @param proteccionDatos
     */
    verificarImpresion(proteccionDatos: string) {
        if (proteccionDatos === 'OK') {
            this.divControlesImpresion.nativeElement.style.pointerEvents = 'auto';
            this.divControlesImpresion.nativeElement.style.opacity = 1;
        } else {
            if (this.presentarMensajeErrorTratamientoDatos) {
                this.mostrarMensajeError(this.msjFaltaTratamientoDatos);
            }
            this.divControlesImpresion.nativeElement.style.pointerEvents = 'none';
            this.divControlesImpresion.nativeElement.style.opacity = 0.5;
            this.presentarMensajeErrorTratamientoDatos = false
        }

    }


    /* Nuevos metodo para el manejo de los reportes */
    descargarNuevoReporteTablaPagos(event: any) {

        this.tablapagos.mcampos.coperacion = String(this.tcaroperacion.pk);
        this.tablapagos.mcampos.idrelacionado = String(this.tcaroperacion.pk);

        let info = this.cargarParametrizacionReporte((this.mcampos.faprobacion >= this.mcampos.ftablados) ? this.repTablaPagosV2 : this.repTablaPagos);
        this.tablapagos.jasperDocs.nombreReporteJasper = info.creporte;
        this.tablapagos.jasperDocs.nombreArchivo = info.nombre + this.tcaroperacion.pk;

        //Enceramos los parametros
        this.tablapagos.jasperDocs.parametros.coperacion = this.tcaroperacion.pk;
        this.tablapagos.jasperDocs.parametros.sucursal = this.appService.dtoServicios.mradicacion.nsucursal;
        this.tablapagos.jasperDocs.parametros.oficina = this.appService.dtoServicios.mradicacion.nagencia;
        this.tablapagos.jasperDocs.parametros.moneda = this.solicitudComponent.registro.mdatos.nmoneda;
        this.tablapagos.jasperDocs.parametros.cuotas = this.tcaroperacion.numerocuotas;
        this.tablapagos.jasperDocs.parametros.monto = Number(this.tcaroperacion.monto.toFixed(2));
        this.tablapagos.jasperDocs.parametros.tasa = this.tcaroperacion.tasa;
        this.tablapagos.jasperDocs.parametros.frecuencia = this.tcaroperacion.mdatos.nfrecuencia;
        this.tablapagos.jasperDocs.parametros.eslegal = true;

        this.tablapagos.jasperDocs.parametros.nproducto = this.nproducto;
        this.tablapagos.jasperDocs.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        this.tablapagos.jasperDocs.parametros.cpersona = this.solicitudComponent.registro.cpersona + '|long';

        this.tablapagos.mcampos.rutas = this.inicializarRutas();

        if (event === true) {
            this.tablapagos.jasperDocs.generaReporteCore();
        }
    }

    descargarNuevoReportePagare(event: any): void {
        // Esta es la poliza debido a que en el reporte dice POLIZA, NO TIENE CAMBIOS
        this.pagareComponente.mcampos.coperacion = String(this.tcaroperacion.pk);
        this.pagareComponente.mcampos.idrelacionado = String(this.tcaroperacion.pk);

        let info = this.cargarParametrizacionReporte(this.repPagare);
        this.pagareComponente.jasperDocs.nombreReporteJasper = info.creporte;
        this.pagareComponente.jasperDocs.nombreArchivo = info.nombre + this.tcaroperacion.pk;

        // Agregar parametros
        this.pagareComponente.jasperDocs.parametros.coperacion = this.tcaroperacion.pk;

        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        this.pagareComponente.mcampos.rutas = this.inicializarRutas();

        if (event === true) {
            this.pagareComponente.jasperDocs.generaReporteCore();
        }
    }

    descargarNuevoReportePagareDos() {
        this.pagaredosComponente.mcampos.coperacion = String(this.tcaroperacion.pk);
        this.pagaredosComponente.mcampos.idrelacionado = String(this.tcaroperacion.pk);
        let info = this.cargarParametrizacionReporte(this.repPagareDos);
        this.pagaredosComponente.jasperDocs.nombreReporteJasper = info.creporte;
        this.pagaredosComponente.jasperDocs.nombreArchivo = info.nombre + this.tcaroperacion.pk;
        this.pagaredosComponente.jasperDocs.parametros.coperacion = this.tcaroperacion.pk;
        this.pagaredosComponente.mcampos.rutas = this.inicializarRutas();

        const rqMantenimiento: any = new Object();
        rqMantenimiento.CODMODULOORIGEN = this.mod;
        rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
        rqMantenimiento.cmodulo = 7;
        rqMantenimiento.ctransaccion = 1055;
        rqMantenimiento.cpersona = this.mfiltros.cpersona;
        rqMantenimiento.coperacion = this.tcaroperacion.pk;

        this.appService.dtoServicios.ejecutarRestMantenimiento(rqMantenimiento, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API }).subscribe(
            resp => {
                this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                if (resp.cod == 'OK') {
                    const bytes = resp.reportebyte;
                    this.pagaredosComponente.jasperDocs.bytesPdf = bytes;
                    if (this.pagaredosComponente.jasperDocs.formatoexportar == 'pdf') {
                        this.pagaredosComponente.jasperDocs.mostrarDialogoGenerico = true;
                        this.pagaredosComponente.jasperDocs.disabledUploadPDF = false;
                    }
                }
            },
            error => {
                this.appService.dtoServicios.manejoError(this.tabid, error);
            }
        );
    }

    descargarNuevoReporteLiquidacion(event: any): void {
        this.liquidacionComponente.mcampos.coperacion = String(this.tcaroperacion.pk);
        this.liquidacionComponente.mcampos.idrelacionado = String(this.tcaroperacion.pk);

        let info = this.cargarParametrizacionReporte(this.repLiquidacion);
        this.liquidacionComponente.jasperDocs.nombreReporteJasper = info.creporte;
        this.liquidacionComponente.jasperDocs.nombreArchivo = info.nombre + this.tcaroperacion.pk;

        // Enceramos los parametros
        this.liquidacionComponente.jasperDocs.parametros.coperacion = this.tcaroperacion.pk;
        this.liquidacionComponente.jasperDocs.parametros.nproducto = this.nproducto;
        this.liquidacionComponente.jasperDocs.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        this.liquidacionComponente.jasperDocs.parametros.cpersona = this.solicitudComponent.registro.cpersona + '|long';

        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        this.liquidacionComponente.mcampos.rutas = this.inicializarRutas();

        if (event === true) {
            this.liquidacionComponente.jasperDocs.generaReporteCore();
        }
    }

    descargarNuevoReporteSolicitud(): void {
        let info;
        this.solicitudComponente.mcampos.coperacion = String(this.tcaroperacion.pk);
        this.solicitudComponente.mcampos.idrelacionado = String(this.tcaroperacion.pk);

        if (this.estaVacio(this.mcampos.fingreso)) {
            this.mostrarMensajeError("FECHA DE INGRESO DE SOLICITUD REQUERIDA PARA GENERAR REPORTE");
            return;
        }

        let nivelCreacionSolicitud: string = '';
        if (this.mcampos.paramFechaSolicituNueva != undefined
            && this.mcampos.paramFechaSolicitudNuevaActa48 != undefined
            && (this.mcampos.fingreso >= this.mcampos.paramFechaSolicituNueva && this.mcampos.fingreso < this.mcampos.paramFechaSolicitudNuevaActa48)) {
            nivelCreacionSolicitud = 'N2';
        } else if (this.mcampos.paramFechaSolicitudNuevaActa48 != undefined
            && this.mcampos.fingreso >= this.mcampos.paramFechaSolicitudNuevaActa48) {
            nivelCreacionSolicitud = 'N3';
        } else {
            nivelCreacionSolicitud = 'N1';
        }
        info = this.asignaReporteSolicitud(nivelCreacionSolicitud);

        this.solicitudComponente.mcampos.nombreReporteJasper = info.creporte;
        this.solicitudComponente.mcampos.nombreArchivo = info.nombre + this.tcaroperacion.pk + '_' + this.tcaroperacion.csolicitud;

        // Enceramos los parametros
        this.solicitudComponente.mcampos.parametros = {};
        this.solicitudComponente.mcampos.parametros.coperacion = this.tcaroperacion.pk;
        this.solicitudComponente.mcampos.parametros.cpersona = this.tcaroperacion.cpersona + '|long';
        this.solicitudComponente.mcampos.parametros.csolicitud = this.tcaroperacion.csolicitud + '|long';;
        this.solicitudComponente.mcampos.parametros.nproducto = this.nproducto;
        this.solicitudComponente.mcampos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;

        //Parametro para no ejecutar firma de documento
        this.solicitudComponente.mcampos.firma = 'false';

        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        this.solicitudComponente.mcampos.rutas = this.inicializarRutas();

        this.solicitudComponente.ejecutarFirma();
    }

    descargarNuevoReporteSeguroDesgravamen() {

        this.seguroComponente.mcampos.coperacion = String(this.tcaroperacion.pk);
        this.seguroComponente.mcampos.idrelacionado = String(this.tcaroperacion.pk);

        this.seguroComponente.mcampos.nombreArchivo = 'SEGURO_DESGRAVAMENT_' + this.tcaroperacion.pk + '_' + this.tcaroperacion.csolicitud;

        if (this.mcampos.estadocivil === undefined || this.mcampos.estadocivil === "") {
            this.mostrarMensajeError("NO POSEE UN ESTADO CIVIL EL SOCIO");
            return
        }

        // Enceramos los parametros
        this.seguroComponente.mcampos.parametros = {};
        this.seguroComponente.mcampos.parametros.nproducto = this.nproducto;
        this.seguroComponente.mcampos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        this.seguroComponente.mcampos.parametros.cpersona = this.solicitudComponent.registro.cpersona + '|long';

        //Parametro para no ejecutar firma de documento
        this.seguroComponente.mcampos.firma = 'false';

        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        this.seguroComponente.mcampos.rutas = this.inicializarRutas();

        if (this.tcaroperacion.monto > 250000) {
            this.tieneConyugueUnionLibreNuevo('7/segurodesgravamenmontomayor.jasper', '7/segurodesgravamenconyuguemontomayor.jasper')
        } else {
            this.mcampos.njasperseguro = (!this.estaVacio(this.tcaroperacion.fvigencia) && (this.tcaroperacion.fvigencia >= this.mcampos.fcertseguro)) ? '7/certificadoseguro.jasper' : '7/segurodesgravamen.jasper';
            this.mcampos.njasperseguroconyugue = (!this.estaVacio(this.tcaroperacion.fvigencia) && (this.tcaroperacion.fvigencia >= this.mcampos.fcertseguro)) ? '7/certificadoseguroconyugue.jasper' : '7/segurodesgravamenconyugue.jasper';
            this.tieneConyugueUnionLibreNuevo(this.mcampos.njasperseguro, this.mcampos.njasperseguroconyugue)
        }
    }


    tieneConyugueUnionLibreNuevo(jasperName: string, conyugueJasper: string): void {
        if (this.solicitudComponent.registro.firmaconcodeudor == null) {
            this.validacionAnteriorNuevo(jasperName, conyugueJasper);
        } else {
            this.mcampos.njasperseguro = (!this.estaVacio(this.tcaroperacion.fvigencia) && (this.tcaroperacion.fvigencia >= this.mcampos.fcertseguro)) ? '7/certificadoseguro.jasper' : '7/segurodesgravamen.jasper';
            this.seguroComponente.mcampos.nombreReporteJasper = this.mcampos.njasperseguro;
            if (this.solicitudComponent.registro.firmaconcodeudor) {
                this.mcampos.njasperseguroconyugue = (!this.estaVacio(this.tcaroperacion.fvigencia) && (this.tcaroperacion.fvigencia >= this.mcampos.fcertseguro)) ? '7/certificadoseguroconyugue.jasper' : '7/segurodesgravamenconyugue.jasper';
                this.seguroComponente.agregarReporte(this.mcampos.njasperseguroconyugue);
            }
            this.seguroComponente.mcampos.parametros.coperacion = this.tcaroperacion.pk;
            this.seguroComponente.ejecutarFirma();
        }
    }

    validacionAnteriorNuevo(jasperName: string, conyugueJasper: string) {
        if (this.mcampos.estadocivil == "U" || this.mcampos.estadocivil == "C") {

            this.seguroComponente.mcampos.nombreReporteJasper = jasperName;
            if (!this.separacionbienes) {
                if (this.validarSeguroDesgravament()) {
                    this.seguroComponente.agregarReporte(conyugueJasper);
                }
            }
            if (this.separacionbienes && this.mcampos.estadocivil == "C") {

                if ((this.fechaSeparacionBien !== null && this.mcampos.fapertura !== null && this.fechaToInteger(new Date(this.fechaSeparacionBien)) > this.mcampos.fapertura) || (this.mcampos.fapertura !== null
                    && this.fechaSeparacionBienParametro !== null && this.mcampos.fapertura < parseInt(this.fechaSeparacionBienParametro))) {
                    //this.solicitud.nombreReporteJasper = '7/segurodesgravamen.jasper';
                    if (this.validarSeguroDesgravament()) {
                        this.seguroComponente.agregarReporte(conyugueJasper);
                    }
                } else {
                    //this.solicitud.nombreReporteJasper = '7/segurodesgrabamen.jasper';
                    this.seguroComponente.mcampos.nombreReporteJasper = jasperName;
                }
            }
        } else {
            this.seguroComponente.mcampos.nombreReporteJasper = jasperName;
        }
        this.seguroComponente.mcampos.parametros.coperacion = this.tcaroperacion.pk;
        this.seguroComponente.ejecutarFirma();
    }

    descargarNuevoReporteTratamientoDeDatos() {

        this.tratamientoDatosComponente.mcampos.coperacion = String(this.tcaroperacion.pk);
        this.tratamientoDatosComponente.mcampos.idrelacionado = String(this.tcaroperacion.pk);

        let info = this.cargarParametrizacionReporte(this.repCDP);
        this.tratamientoDatosComponente.mcampos.nombreReporteJasper = info.creporte;
        this.tratamientoDatosComponente.mcampos.nombreArchivo = info.nombre + this.tcaroperacion.cpersona;

        // Enceramos los parametros
        this.tratamientoDatosComponente.mcampos.parametros = {};
        this.tratamientoDatosComponente.mcampos.parametros.nproducto = this.nproducto;
        this.tratamientoDatosComponente.mcampos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        this.tratamientoDatosComponente.mcampos.parametros.cpersona = this.tcaroperacion.cpersona + '|long';
        this.tratamientoDatosComponente.mcampos.parametros.ccompania = this.tcaroperacion.ccompania;

        //Parametro para no ejecutar firma de documento
        this.tratamientoDatosComponente.mcampos.firma = 'false';


        //Para presemtar la firma en docuemtnos compartidos por naturales y juridicos
        this.tratamientoDatosComponente.mcampos.parametros.firmaJuridica = true;

        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        this.tratamientoDatosComponente.mcampos.rutas = this.inicializarRutas();

        this.tratamientoDatosComponente.ejecutarFirma();
    }

    descargarNuevoReporteLavado(): void {
        let ftrabajo = Number(this.appService.dtoServicios.mradicacion.ftrabajo);
        //Asignacion del id de reporte licitud
        if (ftrabajo < this.fechaReporteLicitudActualizado) {
            this.repLicitud = 3;
        } else if (ftrabajo < this.fechaReporteLicitudActualizado_v2) {
            this.repLicitud = 16;
        } else {
            this.repLicitud = 19;
        }

        this.licitudComponente.mcampos.coperacion = String(this.tcaroperacion.pk);
        this.licitudComponente.mcampos.idrelacionado = String(this.tcaroperacion.pk);

        let info = this.cargarParametrizacionReporte(this.repLicitud);
        this.licitudComponente.mcampos.nombreReporteJasper = info.creporte;
        this.licitudComponente.mcampos.nombreArchivo = info.nombre + this.tcaroperacion.pk;

        let destinofondos = this.datosGeneralesComponent.datos.registro.destfinancierocdetalle + "|" + this.obtenernombredestinofinanciero();

        // Enceramos los parametros
        this.licitudComponente.mcampos.parametros = {};
        this.licitudComponente.mcampos.parametros.coperacion = this.tcaroperacion.pk;
        this.licitudComponente.mcampos.parametros.cpersona = this.tcaroperacion.cpersona + '|long';
        this.licitudComponente.mcampos.parametros.nproducto = this.nproducto;
        this.licitudComponente.mcampos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        this.licitudComponente.mcampos.parametros.secdocumento = this.secuenciaDocumentoLicitud ?? 0;

        //Puntos para la firma del documento
        this.licitudComponente.mcampos.posx = info.posx;
        this.licitudComponente.mcampos.posy = info.posy;
        this.licitudComponente.mcampos.pagina = info.pag;

        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        this.licitudComponente.mcampos.rutas = this.inicializarRutas();

        this.licitudComponente.generaReporteCoreLicitud(this.tcaroperacion.cpersona, this.tcaroperacion.pk, this.tcaroperacion.monto.toString(), "0", 4, "CON RECURSOS PROPIOS", destinofondos, "")
    }

    descargarNuevoReporteAhoProgramado(): void {

        this.contratoComponente.mcampos.coperacion = String(this.tcaroperacion.pk);
        this.contratoComponente.mcampos.idrelacionado = String(this.tcaroperacion.pk);

        let info = this.cargarParametrizacionReporte(this.repContrato);
        this.contratoComponente.mcampos.nombreReporteJasper = info.creporte;
        this.contratoComponente.mcampos.nombreArchivo = info.nombre + this.tcaroperacion.pk;

        // Enceramos los parametros
        this.contratoComponente.mcampos.parametros = {};
        this.contratoComponente.mcampos.parametros.coperacion = this.tcaroperacion.pk;
        this.contratoComponente.mcampos.parametros.cpersona = this.tcaroperacion.cpersona + '|long';
        this.contratoComponente.mcampos.parametros.nproducto = this.nproducto;
        this.contratoComponente.mcampos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;

        //Puntos para la firma del documento
        this.contratoComponente.mcampos.posx = info.posx;
        this.contratoComponente.mcampos.posy = info.posy;
        this.contratoComponente.mcampos.pagina = info.pag;

        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        this.contratoComponente.mcampos.rutas = this.inicializarRutas();

        this.contratoComponente.ejecutarFirma();

    }

    inicializarRutas() {
        return {
            anio: String(this.anioactual),
            mes: String(this.mesactual),
            dia: String(this.diaactual),
            sucursal: String(this.appService.dtoServicios.mradicacion.csucursal),
            identificacion: String(this.solicitudComponent.registro.mdatos.identificacion),
            solicitud: String(this.tcaroperacion.csolicitud),
            coperacion: String(this.tcaroperacion.pk)
        };
    }


    /**
    * Verifica si existe un reporte de apertura en la lista lreportesapertura basado en la secuencia dada.
    * La búsqueda puede ser filtrada adicionalmente por el tipo de persona si se proporciona.
    */
    verificarReporteApertura(secuencia: number, evaluarTipoPersona?: string): boolean {
        let presentarReporte: boolean = false;

        if (!this.estaVacio(evaluarTipoPersona)) {
            presentarReporte = this.lreportesapertura.find(item => item.pk.secuencia == secuencia && item.tipopersona == evaluarTipoPersona) !== undefined;
        } else {
            presentarReporte = this.lreportesapertura.find(item => item.pk.secuencia == secuencia) !== undefined;
        }

        return presentarReporte;
    }

    cargarParametrizacionReporte(secuencia: number): { nombre: string, creporte: string, posx: number, posy: number, pag: number } {
        let nombre = "";
        let creporte = "";
        let posx = 0;
        let posy = 0;
        let pag = 0;

        const data = this.lreportesapertura.find(item => item.pk.secuencia === secuencia);

        if (data) {
            nombre = data.nombrereporte.replace(/\s+/g, '_') + "_";
            creporte = data.creporte;
            posx = data.posx;
            posy = data.posy;
            pag = data.pagina;
        }

        return { nombre, creporte, posx, posy, pag };
    }

    mostrarCuestionario() {
        this.cuestionarioSegDesComponent.mostrarCuestionario()
    }

    ejecutarReporteSeguro(event: any) {
        if (event.completado) {
            this.descargarNuevoReporteSeguroDesgravamen();
        }
    }

    asignaReporteSolicitud(nivel: any): any {
        let dataReport: any;
        switch (nivel) {
            case 'N3':
                if (this.solicitudComponent.registro.mdatos.tipodepersona === 'N') {
                    dataReport = this.cargarParametrizacionReporte(this.repSolicitudTresNatural);
                } else {
                    dataReport = this.cargarParametrizacionReporte(this.repSolicitudTresJuridico);
                }
                break;
            case 'N2':
                if (this.solicitudComponent.registro.mdatos.tipodepersona === 'N') {
                    dataReport = this.cargarParametrizacionReporte(this.repSolicitudDosNatural);
                } else {
                    dataReport = this.cargarParametrizacionReporte(this.repSolicitudDosJuridico);
                }
                break;
            default:
                if (this.solicitudComponent.registro.mdatos.tipodepersona === 'N') {
                    dataReport = this.cargarParametrizacionReporte(this.repSolicitudNatural);
                } else {
                    dataReport = this.cargarParametrizacionReporte(this.repSolicitudJuridico);
                }
        }
        return dataReport;
    }

    descargarReportesScore() {

        this.score.nombreReporteJasper = '7/score_general.jasper';
        this.score.nombreArchivo = 'SCORE_DE_CREDITO_' + this.mcampos.csolicitud;
        this.score.parametros.csolicitud = this.mcampos.csolicitud + '|long';
        this.score.generaReporteCore();
    }


    descargarReporteAsistenciaMedica(event: any) {

        this.asistenciamedicaComponente.mcampos.coperacion = String(this.tcaroperacion.pk);
        this.asistenciamedicaComponente.mcampos.idrelacionado = String(this.tcaroperacion.pk);

        let info = this.cargarParametrizacionReporte(this.repAsistenciaMedica);

        let nombrereporte = "";
        let reporte = info.creporte.split(',');
        if (this.tcaroperacion.monto > 5000) {
            nombrereporte = reporte[1];
        } else {
            nombrereporte = reporte[0];
        }

        this.asistenciamedicaComponente.jasperDocs.nombreReporteJasper = nombrereporte;
        this.asistenciamedicaComponente.jasperDocs.nombreArchivo = info.nombre + this.tcaroperacion.pk;

        //Enceramos los parametros
        this.asistenciamedicaComponente.jasperDocs.parametros.coperacion = this.tcaroperacion.pk;
        this.asistenciamedicaComponente.mcampos.rutas = this.inicializarRutas();

        if (event === true) {
            this.asistenciamedicaComponente.jasperDocs.generaReporteCore();
        }
    }

    descargarReporteAceptacionObligacion(event?: any) {
        this.aceptaObligacionComponente.mcampos.coperacion = String(this.tcaroperacion.pk);
        this.aceptaObligacionComponente.mcampos.idrelacionado = String(this.tcaroperacion.pk);
        let info = this.cargarParametrizacionReporte(this.repAceptaObligacion);
        this.aceptaObligacionComponente.mcampos.nombreReporteJasper = info.creporte;
        this.aceptaObligacionComponente.mcampos.nombreArchivo = info.nombre + this.tcaroperacion.pk;
        this.aceptaObligacionComponente.jasperDocs.nombreReporteJasper = info.creporte;
        this.aceptaObligacionComponente.jasperDocs.nombreArchivo = info.nombre + this.tcaroperacion.pk;

        // Enceramos los parametros
        this.aceptaObligacionComponente.mcampos.parametros = {};
        this.aceptaObligacionComponente.mcampos.parametros.coperacion = this.tcaroperacion.pk;
        this.aceptaObligacionComponente.mcampos.parametros.cpersona = this.tcaroperacion.cpersona + '|long';
        this.aceptaObligacionComponente.mcampos.parametros.nproducto = this.nproducto;
        this.aceptaObligacionComponente.mcampos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;

        //Puntos para la firma del documento
        this.aceptaObligacionComponente.mcampos.posx = info.posx;
        this.aceptaObligacionComponente.mcampos.posy = info.posy;
        this.aceptaObligacionComponente.mcampos.pagina = info.pag;

        this.aceptaObligacionComponente.mcampos.rutas = this.inicializarRutas();

        if (event === true) {
            // (7-1065) poblamos datos
            const rqMantenimiento: any = new Object();
            rqMantenimiento.CODMODULOORIGEN = this.mod;
            rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
            rqMantenimiento.cmodulo = 7;
            rqMantenimiento.ctransaccion = 1065;
            rqMantenimiento.cpersona = this.mfiltros.cpersona;
            rqMantenimiento.coperacion = this.tcaroperacion.pk;

            this.appService.dtoServicios.ejecutarRestMantenimiento(rqMantenimiento, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API }).subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false });
                    if (resp.cod == 'OK') {
                        if (resp.parametrosreporte) {
                            Object.assign(this.aceptaObligacionComponente.mcampos.parametros, resp.parametrosreporte);
                            if (resp.parametrosreporte.cpersona != null) {
                                this.aceptaObligacionComponente.mcampos.parametros.cpersona = resp.parametrosreporte.cpersona + '|long';
                            }
                        }
                        this.aceptaObligacionComponente.jasperDocs.bytesPdf = resp.reportebyte;
                        this.aceptaObligacionComponente.jasperDocs.disabledUploadPDF = false;
                        if (this.aceptaObligacionComponente.jasperDocs.formatoexportar == 'pdf') {
                            this.aceptaObligacionComponente.jasperDocs.mostrarDialogoGenerico = true;
                        }
                    }
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                }
            );
        }
    }

    descargarReporteNotaDebito() {
        this.notaDebitoComponente.mcampos.coperacion = String(this.tcaroperacion.pk);
        this.notaDebitoComponente.mcampos.idrelacionado = String(this.tcaroperacion.pk);

        let info = this.cargarParametrizacionReporte(this.repNotaDebito);
        this.notaDebitoComponente.mcampos.nombreReporteJasper = info.creporte;
        this.notaDebitoComponente.mcampos.nombreArchivo = info.nombre + this.tcaroperacion.pk;

        // Enceramos los parametros
        this.notaDebitoComponente.mcampos.parametros = {};
        this.notaDebitoComponente.mcampos.parametros.coperacion = this.tcaroperacion.pk;
        this.notaDebitoComponente.mcampos.parametros.cpersona = this.tcaroperacion.cpersona + '|long';
        this.notaDebitoComponente.mcampos.parametros.nproducto = this.nproducto;
        this.notaDebitoComponente.mcampos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;

        //Puntos para la firma del documento
        this.notaDebitoComponente.mcampos.posx = info.posx;
        this.notaDebitoComponente.mcampos.posy = info.posy;
        this.notaDebitoComponente.mcampos.pagina = info.pag;

        this.notaDebitoComponente.mcampos.rutas = this.inicializarRutas();

        const rqReporte: any = new Object();
        rqReporte.CODMODULOORIGEN = this.mod;
        rqReporte.CODTRANSACCIONORIGEN = this.tran;
        rqReporte.cmodulo = 7;
        rqReporte.ctransaccion = 1060;
        rqReporte.cpersona = this.mfiltros.cpersona;
        rqReporte.coperacion = this.tcaroperacion.pk;

        this.appService.dtoServicios.ejecutarRestMantenimiento(rqReporte, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API }).subscribe(
            resp => {
                this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false });
                if (resp.cod == 'OK') {
                    if (this.notaDebitoComponente.subirGestor) {
                        if (resp.parametrosreporte) {
                            this.notaDebitoComponente.mcampos.parametros = resp.parametrosreporte;
                            if (resp.parametrosreporte.cpersona != null) {
                                this.notaDebitoComponente.mcampos.parametros.cpersona = resp.parametrosreporte.cpersona + '|long';
                                this.notaDebitoComponente.mcampos.parametros.firmaGestor = true;
                                this.notaDebitoComponente.mcampos.parametros.nproducto = this.nproducto;
                            }
                        }
                        this.notaDebitoComponente.ejecutarFirma();
                    } else {
                        // Sin digitalizacion: mostrar el PDF directamente en el visor del jasper
                        this.notaDebitoComponente.jasperDocs.bytesPdf = resp.reportebyte;
                        this.notaDebitoComponente.jasperDocs.nombreArchivo = this.notaDebitoComponente.mcampos.nombreArchivo;
                        if (this.notaDebitoComponente.jasperDocs.formatoexportar == 'pdf') {
                            this.notaDebitoComponente.jasperDocs.mostrarDialogoGenerico = true;
                            this.notaDebitoComponente.jasperDocs.disabledUploadPDF = false;
                        }
                    }
                }
            },
            error => {
                this.appService.dtoServicios.manejoError(this.tabid, error);
            }
        );
    }
}
