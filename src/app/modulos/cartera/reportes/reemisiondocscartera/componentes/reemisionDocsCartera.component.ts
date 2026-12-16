import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { LovOperacionCarteraComponent } from '../../../lov/operacion/componentes/lov.operacionCartera.component';
import { DocsTramitesComponent } from '@cima/modulos/documentos/util/docstramites/componentes/docsTramites.component';
import { ValidadorHuellaTramitesComponent } from '@cima/modulos/biometria/huella/util/validadorhuellatramites/validadorHuellaTramites.component';
import { CuestionarioSegDesgravamenComponent } from '../subcomponentes/cuestionarioSegDesgravamen.component';
import { v4 as uuidv4 } from 'uuid';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { DocsTramitesModule } from '@cima/modulos/documentos/util/docstramites/docsTramites.module';
import { AccordionModule } from 'primeng/accordion';
import { ScrollPanelModule } from 'primeng/scrollpanel';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-reemision-docs-cartera',
    templateUrl: 'reemisionDocsCartera.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent, LovOperacionCarteraComponent, JasperModule, DocsTramitesModule, ValidadorHuellaTramitesComponent,
        AccordionModule, ScrollPanelModule, CuestionarioSegDesgravamenComponent],
})
export class ReemisionDocsCarteraComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(LovOperacionCarteraComponent, { static: false })
    private lovOperacion: LovOperacionCarteraComponent;


    @ViewChild('boletos', { static: false })
    public jasperboleto: JasperComponent;

    @ViewChild('tratdatos', { static: false })
    public tratdatos: JasperComponent;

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

    @ViewChild('asistenciamedicaComponente', { static: false })
    public asistenciamedicaComponente: DocsTramitesComponent;

    @ViewChild('contratoComponente', { static: false })
    public contratoComponente: DocsTramitesComponent;

    @ViewChild('sorteoComponente', { static: false })
    public sorteoComponente: DocsTramitesComponent;

    @ViewChild('boletoComponente', { static: false })
    public boletoComponente: DocsTramitesComponent;

    @ViewChild(ValidadorHuellaTramitesComponent, { static: true })
    validaHuellaTramiteComponent: ValidadorHuellaTramitesComponent;

    @ViewChild(CuestionarioSegDesgravamenComponent, { static: false })
    cuestionarioSegDesComponent: CuestionarioSegDesgravamenComponent;

    @ViewChild('score', { static: false })
    public score: JasperComponent;

    @ViewChild('pagaredosComponente', { static: false })
    public pagaredosComponente: DocsTramitesComponent;

    @ViewChild('notaDebitoComponente', { static: false })
    public notaDebitoComponente: DocsTramitesComponent;

    @ViewChild('aceptaObligacionComponente', { static: false })
    public aceptaObligacionComponente: DocsTramitesComponent;

    imprimirScore = false;

    public lnivel: SelectItem[] = [{ label: '...', value: null }];
    mostrarDialogoReporte: boolean = false;
    public ltratamientoDatos: any[] = [];
    public ltratamientoDatosReporte: any[] = [];
    public elementosCoincidentes: any[] = [];

    public existeAhorroProgramado = false;
    fechaSeparacionBien = null;
    separacionbienes = false;
    fechaSeparacionBienParametro = null;
    montooriginal = 0;
    mostrarLicitudFondos = false;
    segurodesgrabamen = false;
    asistenciamedica = false;
    tieneboletos = false;
    autorizacionDeclaracionSalud = false;
    private cmodulo = 7;
    private ctrasaccion = 126;
    seguroDesgravamentConyugue: boolean = true

    private firmaconcodeudor: boolean = null;

    //Seccion para la imrpesion de reportes por aws
    identificacion: string = null;
    nproducto: string = null;
    escartera: boolean = true;
    //cdocumentoCarteraTratamiento: number = 1;
    cdocumentoCarteraTablaPagos: number = 2;
    cdocumentoCarteraLiquidacion: number = 5;
    cdocumentoCarteraLicitud: number = 6;
    cdocumentoCarteraSolicitud: number = 8;
    cdocumentoCarteraSeguro: number = 9;
    cdocumentoCarteraPagare: number = 10;
    cdocumentoCarteraContrato: number = 11;
    cdocumentoSorteo: number = 12;
    cdocumentoBoleto: number = 13;
    cdocumentoCarteraPagareDos: number = 14;
    cdocumentoCarteraTablaPagosV2: number = 15;
    cdocumentoAsistenciaMedica: number = 18;
    cdocumentoCarteraAceptacionObligacion: number = 21;
    cdocumentoCarteraNotaDebito: number = 22;

    reemision: boolean = true;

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
    private secuenciaDocumentoLicitud = 0;
    public fechaReporteLicitudActualizado = 0;
    public fechaReporteLicitudActualizado_v2 = 0;
    repTablaPagosV2: number = 18;
    repAsistenciaMedica: number = 20;
    repAceptaObligacion: number = 21;
    repNotaDebito: number = 22;
    tienegarantiafogeps = false;

    lreportesapertura: any[] = [];

    //PARAMETRO QUE INDICA EL PORCENTAJE DE COMPRESION DEL PDF
    porcentajeCompresion: string = null;

    alertService: any;
    verPagareDos: boolean = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'CARTERAVENCIDA', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.mfiltros.ffin = this.fechaactual;
        this.consultarCatalogos();
    }

    crearNuevo() {
    }

    actualizar() {
    }

    eliminar() {
    }

    cancelar() {
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        //this.crearConsultaEsConcentimeito();
        this.crearDtoConsultaPersona();
        super.consultar();
    }

    consultarpersona() {
        this.crearDtoConsultaPersona();
        super.consultar();
    }

    crearDtoConsulta() {
        const mfiltrosespa = {
            "t.pk = ": "j.csolicitud",
            "j.csolicitud = ": this.mcampos.csolicitud,
        };

        const ConsultaSolicitudCartera = super.crearConsulta('TcarOperacion j , TcarSolicitud ', 'N', 't.pk', null, mfiltrosespa);
        ConsultaSolicitudCartera.addSubquery('TgenTipoProducto', 'nombre', 'nproducto', 'i.pk.cmodulo = t.cmodulo and i.pk.cproducto = t.cproducto and i.pk.ctipoproducto = t.ctipoproducto ');
        ConsultaSolicitudCartera.addSubquery('TperPersonaDetalle', 'identificacion', 'identificacion', 'i.pk.cpersona = t.cpersona');
        ConsultaSolicitudCartera.addSubquery('TcarOperacionDatos', 'tieneasistenciamedica', 'ntieneasistenciamedica', 'i.pk = j.pk');
        this.addConsultaPorAlias('SOLICITUDCARTERA', ConsultaSolicitudCartera);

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
            "t.pk = ": "j.csolicitud",
            "j.pk = ": "'" + this.mcampos.csolicitud + "'",
        };
        const ConsultaScore = super.crearConsulta('TcarOperacion j , TcarSolicitudScore ', 'N', 't.pk', null, mfiltrosespecialScore);
        this.addConsultaPorAlias('SCORE', ConsultaScore);

        const mfiltrosoperacionLicitud = {
            "t.numerolicitud =": "tp.pk",
            "tp.csolicitud = ": "'" + this.mcampos.csolicitud + "'"
        };
        const consultaLicitud = super.crearConsulta('TcarOperacion tp, TgenLicitudFondos ', 'Y', 't.numerolicitud', null, mfiltrosoperacionLicitud);
        this.addConsultaPorAlias('LICITUDFONDO', consultaLicitud);

        const mfiltrosDatos = {
            "pk": this.mcampos.coperacion,
        };
        const OperacionDatos = super.crearConsulta('TcarOperacionDatos', 'N', 't.pk', null, null, mfiltrosDatos);
        OperacionDatos.addSubquery('TperComentarios', 'pk.secuencia', 'secuencia', `i.pk.cpersona = ${this.mfiltros.cpersona} and i.pk.ccompania = ${this.mcampos.ccompania} and i.comentario like '%${'Pendiente de Firmar Formulario'}%'`);
        this.addConsultaPorAlias('OPERACIONDATOS', OperacionDatos);
    }

    crearConsultaEsConcentimeito() {

    }
    crearDtoConsultaPersona() {
        const mfiltrosespa = {
            "t.pk.cpersona = ": "j.cpersona",
            "j.pk = ": "'" + this.mcampos.coperacion + "'",
        };
        const ConsultaPersonaCartera = super.crearConsulta('TcarOperacion j , TperNatural ', 'N', 't.pk', null, mfiltrosespa);
        this.addConsultaPorAlias('PERNATURALCARTERA', ConsultaPersonaCartera);

        const mfiltroparametroslicitud = {};
        mfiltroparametroslicitud['pk.codigo'] = 'MONTOMAXIMOLAVADOACTIOS';
        const consultaParamMontoMaximo = super.crearConsulta('TgenParametros', 'N', 't.pk', mfiltroparametroslicitud, null);
        this.addConsultaPorAlias('MONTOLAVADOACTIVOS', consultaParamMontoMaximo);

        const mfiltroparametros = {};
        mfiltroparametros['pk.codigo'] = 'SEPARACIONBIENES-FAPLICACION';
        const consultaParam = super.crearConsulta('TcarParametros', 'N', 't.pk', mfiltroparametros, null);
        this.addConsultaPorAlias('FECHASEPARACIONBIENES', consultaParam);

        const mfiltrosolipersona: any = {};
        mfiltrosolipersona.pk_csolicitud = this.mcampos.csolicitud;

        const consultaSoliPersona = super.crearConsulta('TcarSolicitudPersona', 'Y', 't.pk', mfiltrosolipersona, null);
        this.addConsultaPorAlias('TCARSOLICITUDPERSONA', consultaSoliPersona);

        const mfiltrosBoletos = {
            "t.coperacionexterno = ": "'" + this.mcampos.coperacion + "'"
        };
        const consultaboletos = super.crearConsulta('TvisSorteoBoleto', 'Y', 't.coperacionexterno', null, mfiltrosBoletos);
        this.addConsultaPorAlias('BOLETOS', consultaboletos);

        if ((this.mcampos.coperacion != null && this.mcampos.coperacion != undefined) && this.mcampos.tipoPersona !== 'J') {
            const filtroSolicitud = {
                "pk.coperacion": this.mcampos.coperacion
            };
            const firmantesSolicitud = super.crearConsulta('TcarOperacionPersona', 'Y', 't.pk', filtroSolicitud, null);
            firmantesSolicitud.addSubquery('TperTratamientoDatos', 'esconsentimientocompartir', 'consentimiento', 't.pk.cpersona = i.pk.cpersona');
            firmantesSolicitud.addSubquery('TperPersonaDetalle', 'pk.ccompania', 'ccompania', 't.pk.cpersona = i.pk.cpersona');
            firmantesSolicitud.addSubquery('TperPersonaDetalle', 'nombre', 'pnombre', 't.pk.cpersona = i.pk.cpersona');
            firmantesSolicitud.addSubquery('TcarRelacionPersona', 'nombre', 'nrelacion', 'i.pk = t.crelacion');
            firmantesSolicitud.addSubquery('TperVinculacionFamiliar', 'pk.cpersonavinculada', 'cpersonavinculadaconyuge', 'i.pk.cpersona = t.pk.cpersona and i.ctipovinculacion in (5, 22)');
            firmantesSolicitud.addSubquery('TperVinculacionFamiliar', 'ctipovinculacion', 'vinculacionconyuge', 'i.pk.cpersona = t.pk.cpersona and i.ctipovinculacion in (5, 22)');
            firmantesSolicitud.addSubquery('TperNatural', 'separacionbienes', 'separacionbienes', 'i.pk.cpersona = t.pk.cpersona');
            this.addConsultaPorAlias('MIEMBROSSOLICITUD', firmantesSolicitud);
        }


    }


    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.mostrarLicitudFondos = false;
        this.segurodesgrabamen = false;
        this.asistenciamedica = false;
        this.tieneboletos = false;
        this.imprimirScore = false;

        if (resp.cod == "OK") {
            if (typeof (resp.SOLICITUDCARTERA) != "undefined") {
                this.nproducto = resp.SOLICITUDCARTERA.mdatos.nproducto;
                this.identificacion = resp.SOLICITUDCARTERA.mdatos.identificacion;
                this.asistenciamedica = resp.SOLICITUDCARTERA.mdatos.ntieneasistenciamedica;
                this.seguroDesgravamentConyugue = this.validarSeguroDesgravamen(resp.SOLICITUDCARTERA);
                if (typeof (resp.SOLICITUDCARTERA.montocuentaacumulacion) != "undefined") {
                    this.firmaconcodeudor = resp.SOLICITUDCARTERA.firmaconcodeudor;
                    let montocuentaacumulacion = resp.SOLICITUDCARTERA.montocuentaacumulacion;
                    if (montocuentaacumulacion != null && montocuentaacumulacion != "") {
                        this.existeAhorroProgramado = true;
                    }
                }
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
                if (this.montooriginal >= resp.MONTOLAVADOACTIVOS.numero) {
                    this.mostrarLicitudFondos = true;
                }
            }

            if (typeof (resp.BOLETOS) != "undefined") {
                if (resp.BOLETOS.length > 0) {
                    this.tieneboletos = true;
                }
            }

            if ((typeof (resp.MIEMBROSSOLICITUD) != "undefined" && this.mcampos.tipoPersona !== 'J')) {
                this.obtenerCpersonaTratamientoDato(resp);
            }

            if (typeof (resp.TRATAMIENTODATOS) != "undefined" && this.mcampos.tipoPersona !== 'J') {
                this.filtrarTratamientoDatos(resp);
            }

            if (resp.SCORE != null && typeof (resp.SCORE) != "undefined") {
                this.imprimirScore = true;
            }

            if (!this.estaVacio(resp.OPERACIONDATOS)) {
                this.autorizacionDeclaracionSalud = this.estaVacio(resp.OPERACIONDATOS.firmaformdeclarasalud) ? false : resp.OPERACIONDATOS.firmaformdeclarasalud;
                this.mcampos.secuencia = this.estaVacio(resp.OPERACIONDATOS.mdatos.secuencia) ? 0 : resp.OPERACIONDATOS.mdatos.secuencia;
                this.tienegarantiafogeps = resp.OPERACIONDATOS.tienegarantiafogeps;
            }

            this.cuestionarioSegDesComponent.postQuery(resp);

            this.cuestionarioSegDesComponent.coperacion = this.mcampos.coperacion;
            this.cuestionarioSegDesComponent.mcampos.cpersonaprincipal = this.mfiltros.cpersona;
            this.cuestionarioSegDesComponent.mcampos.npersona = this.mcampos.npersona;
            this.cuestionarioSegDesComponent.consultar();

        }
        if (!this.estaVacio(resp.FECHACERTSEGURO)) {
            this.mcampos.fcertseguro = resp.FECHACERTSEGURO.numero;
        }

        if (!this.estaVacio(resp.FGENERASOLICITUD)) {
            this.mcampos.fingreso = resp.SOLICITUDCARTERA.fingreso;
            this.mcampos.paramFechaSolicituNueva = resp.FGENERASOLICITUD.numero;
        }

        if (!this.estaVacio(resp.FGENERASOLICITUDACTA48)) {
            this.mcampos.fingreso = resp.SOLICITUDCARTERA.fingreso;
            this.mcampos.paramFechaSolicitudNuevaActa48 = resp.FGENERASOLICITUDACTA48.numero;
        }

        if (!this.estaVacio(resp.FGENERAPAGAREV2)) {
            this.mcampos.paramFechaPagareV2 = resp.FGENERAPAGAREV2.numero;
            this.mcampos.faprobacion = resp.SOLICITUDCARTERA.faprobacion;
            if (this.mcampos.faprobacion >= this.mcampos.paramFechaPagareV2) {
                this.verPagareDos = true;
            } else {
                this.verPagareDos = false;
            }
        }

        if (typeof (resp.LICITUDFONDO) != "undefined") {
            if (resp.LICITUDFONDO != null && resp.LICITUDFONDO.length > 0) {
                this.secuenciaDocumentoLicitud = resp.LICITUDFONDO[0].secuenciadocumentolicitud;
            }
        }

        if (!this.estaVacio(resp.FGENERATABLAV2)) {
            this.mcampos.ftablados = resp.FGENERATABLAV2.numero;
            this.mcampos.faprobacion = resp.SOLICITUDCARTERA.faprobacion;
        }
    }

    validarSeguroDesgravamen(datosTcarSolicitud: any): boolean {
        let agregarReporte = true;
        if (datosTcarSolicitud.ctipoproducto === 11 && datosTcarSolicitud.clasegarantiacdetalle === 'GR') {
            agregarReporte = false;
        }
        if (datosTcarSolicitud.clasegarantiacdetalle === 'GP' || datosTcarSolicitud.clasegarantiacdetalle === 'GR') {
            agregarReporte = false;
        }
        return agregarReporte;
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
    }

    public postCommit(resp: any) {
    }

    /**Muestra lov de personas */
    mostrarLovPersona(): void {
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonaSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.lovOperacion.mfiltros.pk = null;
            this.mfiltros.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
            this.mcampos.tipoPersona = reg.registro.tp;
            this.mcampos.ccompania = reg.registro.ccompania;
            this.validaHuellaTramiteComponent.fijarDatosPersona(reg.registro, false, 'mostrarLovOperacion', false);
        }
    }

    mostrarLovOperacion(): void {
        if (this.estaVacio(this.mfiltros.cpersona)) {
            this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
            return;
        }
        this.mcampos.coperacion = null;
        this.mcampos.csolicitud = null;
        this.mcampos.cmoneda = null
        this.lovOperacion.mfiltros.cpersona = this.mfiltros.cpersona;
        this.lovOperacion.mfiltrosesp.cusuarioapertura = `not in ('BDW')`
        this.lovOperacion.showDialog();
        this.lovOperacion.consultar();
    }

    /**Retorno de lov de operacion. */
    fijarLovOperacionSelec(reg: any): void {
        this.limpiarMensajes();
        this.validaHuellaTramiteComponent.cambioEstadoHuella(reg.registro.firmadigital);
        if (!this.validaHuellaTramiteComponent.pasaValidaciones()) return;
        this.existeAhorroProgramado = false;
        this.mcampos.firmadigital = reg.registro.firmadigital;
        this.mcampos.coperacion = reg.registro.coperacion;
        this.mcampos.csolicitud = reg.registro.csolicitud;
        this.mcampos.csucursalope = reg.registro.csucursal;
        this.mcampos.cagenciaope = reg.registro.cagencia;
        this.mcampos.cmoneda = reg.registro.cmoneda;
        this.mcampos.nmoneda = reg.registro.nmoneda;
        this.mcampos.fapertura = reg.registro.faper;
        this.montooriginal = reg.registro.montooriginal;
        this.mcampos.fvigencia = reg.registro.fvigencia;
        if (this.mcampos.csolicitud != null) {
            this.consultar();
        } else {
            this.consultarpersona();
        }
    }


    descargarReporteBoletos(): void {
        this.jasperboleto.nombreReporteJasper = '5/documentocupon.jasper';
        this.jasperboleto.nombreArchivo = 'CUPON SORTEO' + this.mcampos.coperacion;;
        // Agregar parametros
        this.jasperboleto.parametros.coperacionexterno = this.mcampos.coperacion;
        this.jasperboleto.parametros.cmoduloorigen = this.mod;
        this.jasperboleto.generaReporteCore();
    }

    /**
     * Descarga reporte tratamiento de datos
     *
     *
     *
     * */
    descargarReporteTratamientoDeDatos(reg: any) {
        this.tratdatos.nombreReporteJasper = '3/consentimiento_proteccion_datospersonales.jasper';
        this.tratdatos.nombreArchivo = 'CONSENTIMIENTO_PROTECCION_DATOS_PERSONALES_' + reg.cpersona;
        this.tratdatos.parametros.nproducto = this.nproducto;
        this.tratdatos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        this.tratdatos.parametros.cpersona = reg.cpersona + '|long';
        this.tratdatos.parametros.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.tratdatos.generaReporteCore();
    }

    obtenerCpersonaTratamientoDato(data: any) {
        this.ltratamientoDatos = []
        const ptratamientoDatos: any = {};
        ptratamientoDatos.cpersona = this.mfiltros.cpersona;
        ptratamientoDatos.ccompania = this.mcampos.ccompania;
        ptratamientoDatos.nrelacion = 'DEUDOR';
        this.ltratamientoDatos.push(ptratamientoDatos);

        if (data.MIEMBROSSOLICITUD !== null) {
            for (let personaRelacion of data.MIEMBROSSOLICITUD) {
                const ptratamientoDatos: any = {};
                ptratamientoDatos.cpersona = personaRelacion.pk.cpersona;
                ptratamientoDatos.ccompania = personaRelacion.pk.ccompania;
                ptratamientoDatos.nrelacion = personaRelacion.mdatos.nrelacion;
                this.ltratamientoDatos.push({ ...ptratamientoDatos });

                //OBTIENE LOS CPERSONA CONYUGES SI NO TIENE SEPARACION DE BIENES LOS GARANTES
                if (!personaRelacion.mdatos.separacionbienes && personaRelacion.mdatos.nrelacion !== "CODEUDOR"
                    && !this.estaVacio(personaRelacion.mdatos.cpersonavinculadaconyuge)) {
                    ptratamientoDatos.cpersona = personaRelacion.mdatos.cpersonavinculadaconyuge;
                    ptratamientoDatos.ccompania = personaRelacion.mdatos.ccompania;
                    ptratamientoDatos.nrelacion = 'CONYUGE';
                    this.ltratamientoDatos.push({ ...ptratamientoDatos });
                }
            }

        }
    }
    mostrarDialogoReportes() {
        if (this.mcampos.coperacion == undefined || this.mcampos.coperacion == null) {
            this.mostrarMensajeError('NO EXISTE CODIGO DE COPERACIÓN')
        } else {
            this.crearDtoConsultaTratamientoDatos();
            super.consultar();
            this.mostrarDialogoReporte = true;
        }

    }

    cerrarDialogoReportes() {
        this.mostrarDialogoReporte = false;

    }
    /**
     * Filtro al listado peronas en tratamiento de datos por fecha de ingresos
     * @param resp
     */
    public filtrarTratamientoDatos(resp: any) {

        this.ltratamientoDatosReporte = resp.TRATAMIENTODATOS.filter(registro => (
            registro.cmodulo == this.cmodulo &&  // compara el modulo de la cmodulo 7
            registro.ctransaccion == this.ctrasaccion // compara por la transacción 126
        ));

        this.ltratamientoDatos = this.ltratamientoDatos.map(dato => {
            const match = this.ltratamientoDatosReporte.find(
                datoReporte => datoReporte.pk.cpersona === dato.cpersona
            );
            if (match) {
                dato.pnombre = match.mdatos.pnombre; // Agregar el pnombre
            }
            return dato;
        });

        this.elementosCoincidentes = this.ltratamientoDatos.filter(
            dato => this.ltratamientoDatosReporte.some(
                datoReporte => datoReporte.pk.cpersona === dato.cpersona
            ));
    }

    /**
         * DTO PARA CONSULTA EN LA TABLA TPERTRATAMIENTODATOS
         */
    crearDtoConsultaTratamientoDatos() {

        this.fijarFiltrosConsultaTratamientoDatos();
        const consulta = super.crearConsulta('TperTratamientoDatos', 'Y', 't.pk.cpersona', null, this.mfiltrosesp);
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'pnombre', 't.pk.cpersona = i.pk.cpersona');
        this.addConsultaPorAlias('TRATAMIENTODATOS', consulta);
    }

    /**
     * FILTRO PARA BUSCAR VARIOS CPERSONA EN LA TABLA TPERTRATAMIENTODATOS
     */
    public fijarFiltrosConsultaTratamientoDatos() {
        const cpersonasArray = this.ltratamientoDatos.map(registro => registro.cpersona);
        const cpersonasString = cpersonasArray.join(", ");
        this.mfiltrosesp.pk_cpersona = `IN (${cpersonasString})`;
    }

    //Nuevos metodos para la reimpresion de documentos
    descargarNuevoReporteTablaPagos(event: any) {

        this.tablapagos.mcampos.coperacion = String(this.mcampos.coperacion);
        this.tablapagos.mcampos.idrelacionado = String(this.mcampos.coperacion);

        let info = this.cargarParametrizacionReporte((this.mcampos.faprobacion >= this.mcampos.ftablados) ? this.repTablaPagosV2 : this.repTablaPagos);
        this.tablapagos.jasperDocs.nombreReporteJasper = info.creporte;
        this.tablapagos.jasperDocs.nombreArchivo = info.nombre + this.mcampos.coperacion;

        //Enceramos los parametros
        this.tablapagos.jasperDocs.parametros = {};
        this.tablapagos.jasperDocs.parametros.coperacion = this.mcampos.coperacion;
        this.tablapagos.jasperDocs.parametros.sucursal = this.appService.dtoServicios.mradicacion.nsucursal;
        this.tablapagos.jasperDocs.parametros.oficina = this.appService.dtoServicios.mradicacion.nagencia;
        this.tablapagos.jasperDocs.parametros.eslegal = true;

        this.tablapagos.jasperDocs.parametros.nproducto = this.nproducto;
        this.tablapagos.jasperDocs.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        this.tablapagos.jasperDocs.parametros.cpersona = this.mfiltros.cpersona + '|long';

        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        this.tablapagos.mcampos.rutas = this.inicializarRutas();

        if (event === true) {
            this.tablapagos.jasperDocs.generaReporteCore();
        }
    }

    descargarNuevoReportePagare(event: any): void {
        // Esta es la poliza debido a que en el reporte dice POLIZA, NO TIENE CAMBIOS
        this.pagareComponente.mcampos.coperacion = String(this.mcampos.coperacion);
        this.pagareComponente.mcampos.idrelacionado = String(this.mcampos.coperacion);

        let info = this.cargarParametrizacionReporte(this.repPagare);
        this.pagareComponente.jasperDocs.nombreReporteJasper = info.creporte;
        this.pagareComponente.jasperDocs.nombreArchivo = info.nombre + this.mcampos.coperacion;

        // Agregar parametros
        this.pagareComponente.jasperDocs.parametros.coperacion = this.mcampos.coperacion;
        this.pagareComponente.jasperDocs.parametros.reimpresion = 1;

        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        this.pagareComponente.mcampos.rutas = this.inicializarRutas();

        if (event === true) {
            this.pagareComponente.jasperDocs.generaReporteCore();
        }

    }

    descargarNuevoReportePagareDos() {
        this.pagaredosComponente.mcampos.coperacion = String(this.mcampos.coperacion);
        this.pagaredosComponente.mcampos.idrelacionado = String(this.mcampos.coperacion);
        let info = this.cargarParametrizacionReporte(this.repPagareDos);
        this.pagaredosComponente.jasperDocs.nombreReporteJasper = info.creporte;
        this.pagaredosComponente.jasperDocs.nombreArchivo = info.nombre + this.mcampos.coperacion;
        this.pagaredosComponente.jasperDocs.parametros.coperacion = this.mcampos.coperacion;
        this.pagaredosComponente.mcampos.rutas = this.inicializarRutas();

        const rqMantenimiento: any = new Object();
        rqMantenimiento.CODMODULOORIGEN = this.mod;
        rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
        rqMantenimiento.cmodulo = 7;
        rqMantenimiento.ctransaccion = 1055;
        rqMantenimiento.cpersona = this.mfiltros.cpersona;
        rqMantenimiento.coperacion = this.mcampos.coperacion;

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

        this.liquidacionComponente.mcampos.coperacion = String(this.mcampos.coperacion);
        this.liquidacionComponente.mcampos.idrelacionado = String(this.mcampos.coperacion);

        let info = this.cargarParametrizacionReporte(this.repLiquidacion);
        this.liquidacionComponente.jasperDocs.nombreReporteJasper = info.creporte;
        this.liquidacionComponente.jasperDocs.nombreArchivo = info.nombre + this.mcampos.coperacion;

        // Enceramos los parametros
        this.liquidacionComponente.jasperDocs.parametros = {};
        this.liquidacionComponente.jasperDocs.parametros.coperacion = this.mcampos.coperacion;
        this.liquidacionComponente.jasperDocs.parametros.nproducto = this.nproducto;
        this.liquidacionComponente.jasperDocs.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        this.liquidacionComponente.jasperDocs.parametros.cpersona = this.mfiltros.cpersona + '|long';

        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        this.liquidacionComponente.mcampos.rutas = this.inicializarRutas();


        if (event === true) {
            this.liquidacionComponente.jasperDocs.generaReporteCore();
        }

    }

    descargarNuevoReporteSolicitud(): void {
        let info;
        this.solicitudComponente.mcampos.coperacion = String(this.mcampos.coperacion);
        this.solicitudComponente.mcampos.idrelacionado = String(this.mcampos.coperacion);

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
        this.solicitudComponente.mcampos.nombreArchivo = info.nombre + this.mcampos.coperacion + '_' + this.mcampos.csolicitud;

        if (this.mcampos.csolicitud == undefined) {
            const msgs = [];
            msgs.push({ id: uuidv4(), severity: 'error', summary: "No existe el código de la solicitud." });
            this.appService.dtoServicios.mostrarMensaje(this.tabid, false, msgs);
            return;
        }

        // Enceramos los parametros
        this.solicitudComponente.mcampos.parametros = {};
        this.solicitudComponente.mcampos.parametros.coperacion = this.mcampos.coperacion;
        this.solicitudComponente.mcampos.parametros.cpersona = this.mfiltros.cpersona + '|long';
        this.solicitudComponente.mcampos.parametros.csolicitud = this.mcampos.csolicitud + '|long';;
        this.solicitudComponente.mcampos.parametros.nproducto = this.nproducto;
        this.solicitudComponente.mcampos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;

        //Parametro para no ejecutar firma de documento
        this.solicitudComponente.mcampos.firma = 'false';

        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        this.solicitudComponente.mcampos.rutas = this.inicializarRutas();

        this.solicitudComponente.ejecutarFirma();
    }

    descargarNuevoReporteSeguroDesgravamen() {

        this.seguroComponente.mcampos.coperacion = String(this.mcampos.coperacion);
        this.seguroComponente.mcampos.idrelacionado = String(this.mcampos.coperacion);

        this.seguroComponente.mcampos.nombreArchivo = 'SEGURO_DESGRAVAMENT_' + this.mcampos.coperacion + '_' + this.mcampos.csolicitud;

        if (this.mfiltros.cpersona == undefined) {
            const msgs = [];
            msgs.push({ id: uuidv4(), severity: 'error', summary: "Selecione una persona." });
            this.appService.dtoServicios.mostrarMensaje(this.tabid, false, msgs);
            return;
        }

        if (this.mcampos.estadocivil === undefined || this.mcampos.estadocivil === "") {
            this.mostrarMensajeError("NO POSEE UN ESTADO CIVIL EL SOCIO");
            return
        }

        // Enceramos los parametros
        this.seguroComponente.mcampos.parametros = {};
        this.seguroComponente.mcampos.parametros.nproducto = this.nproducto;
        this.seguroComponente.mcampos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        this.seguroComponente.mcampos.parametros.cpersona = this.mfiltros.cpersona + '|long';

        //Parametro para no ejecutar firma de documento
        this.seguroComponente.mcampos.firma = 'false';

        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        this.seguroComponente.mcampos.rutas = this.inicializarRutas();

        // Valida si debe ejecutar la transaccion para actualizar la alerta de declaracion de salud.
        if (this.autorizacionDeclaracionSalud) {
            const rqMantenimiento: any = new Object();
            rqMantenimiento.CODMODULOORIGEN = this.mod;
            rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
            rqMantenimiento.cmodulo = 7;
            rqMantenimiento.ctransaccion = 617;
            rqMantenimiento.cpersona = this.mfiltros.cpersona;
            rqMantenimiento.secuencia = this.mcampos.secuencia;

            this.appService.dtoServicios.ejecutarRestMantenimiento(rqMantenimiento, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
                .subscribe({
                    next: (resp) => {
                        this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: true });
                        if (resp.cod === 'OK') {
                            this.metodoGeneraReporteSeguroDesgravamen();
                        }
                    },
                    error: (error) => {

                    }
                });
        } else {
            this.metodoGeneraReporteSeguroDesgravamen();
        }

    }

    // ejecuta la logica del reporte de seguro desgravamen
    metodoGeneraReporteSeguroDesgravamen() {
        if (this.firmaconcodeudor == null) {
            this.validacionAnteriorNuevo();
        } else {
            // Si la operacion tiene la marca de firma declaracion de salud, obligatoriamente debe generar el nuevo reporte del seguro.
            if (this.autorizacionDeclaracionSalud) {
                this.mcampos.njasperseguro = '7/certificadoseguro.jasper';
                this.mcampos.njasperseguroconyugue = '7/certificadoseguroconyugue.jasper';
            } else {
                this.mcampos.njasperseguro = (!this.estaVacio(this.mcampos.fvigencia) && (this.mcampos.fvigencia >= this.mcampos.fcertseguro)) ? '7/certificadoseguro.jasper' : '7/segurodesgravamen.jasper';
                this.mcampos.njasperseguroconyugue = (!this.estaVacio(this.mcampos.fvigencia) && (this.mcampos.fvigencia >= this.mcampos.fcertseguro)) ? '7/certificadoseguroconyugue.jasper' : '7/segurodesgravamenconyugue.jasper';
            }
            this.seguroComponente.mcampos.nombreReporteJasper = this.mcampos.njasperseguro;
            if (this.firmaconcodeudor) {
                this.seguroComponente.agregarReporte(this.mcampos.njasperseguroconyugue);
            }
            this.seguroComponente.mcampos.parametros.coperacion = this.mcampos.coperacion;
            this.seguroComponente.ejecutarFirma();
        }
    }

    validacionAnteriorNuevo() {
        // Si la operacion tiene la marca de firma declaracion de salud, obligatoriamente debe generar el nuevo reporte del seguro.
        if (this.autorizacionDeclaracionSalud) {
            this.mcampos.njasperseguro = '7/certificadoseguro.jasper';
        } else {
            this.mcampos.njasperseguro = (!this.estaVacio(this.mcampos.fvigencia) && (this.mcampos.fvigencia >= this.mcampos.fcertseguro)) ? '7/certificadoseguro.jasper' : '7/segurodesgravamen.jasper';
        }
        if (this.mcampos.estadocivil == "U" || this.mcampos.estadocivil == "C") {
            this.seguroComponente.mcampos.nombreReporteJasper = this.mcampos.njasperseguro;
            if (this.separacionbienes && this.mcampos.estadocivil == "C") {
                if ((this.fechaSeparacionBien !== null
                    && this.mcampos.fapertura !== null
                    && this.fechaToInteger(new Date(this.fechaSeparacionBien)) > this.mcampos.fapertura)
                    || (this.mcampos.fapertura !== null
                        && this.fechaSeparacionBienParametro !== null
                        && this.mcampos.fapertura < parseInt(this.fechaSeparacionBienParametro))) {
                    this.seguroComponente.mcampos.nombreReporteJasper = this.mcampos.njasperseguro;
                } else {
                    //this.jaspersolicitudcredito.nombreReporteJasper = '7/segurodesgrabamen.jasper';
                    this.seguroComponente.mcampos.nombreReporteJasper = this.mcampos.njasperseguro;
                }
            } else {
                if (this.seguroDesgravamentConyugue) {
                    // Si la operacion tiene la marca de firma declaracion de salud, obligatoriamente debe generar el nuevo reporte del seguro.
                    if (this.autorizacionDeclaracionSalud) {
                        this.mcampos.njasperseguroconyugue = '7/certificadoseguroconyugue.jasper';
                    } else {
                        this.mcampos.njasperseguroconyugue = (!this.estaVacio(this.mcampos.fvigencia) && (this.mcampos.fvigencia >= this.mcampos.fcertseguro)) ? '7/certificadoseguroconyugue.jasper' : '7/segurodesgravamenconyugue.jasper';
                    }
                    this.seguroComponente.agregarReporte(this.mcampos.njasperseguroconyugue);
                }
            }
        }
        else
            //this.jaspersolicitudcredito.nombreReporteJasper = '7/segurodesgrabamen.jasper';
            this.seguroComponente.mcampos.nombreReporteJasper = this.mcampos.njasperseguro;

        this.seguroComponente.mcampos.parametros.coperacion = this.mcampos.coperacion;
        this.seguroComponente.ejecutarFirma();
    }


    descargarNuevoReporteTratamientoDeDatos() {

        this.tratamientoDatosComponente.mcampos.coperacion = String(this.mcampos.coperacion);
        this.tratamientoDatosComponente.mcampos.idrelacionado = String(this.mcampos.coperacion);

        let info = this.cargarParametrizacionReporte(this.repCDP);
        this.tratamientoDatosComponente.mcampos.nombreReporteJasper = info.creporte;
        this.tratamientoDatosComponente.mcampos.nombreArchivo = info.nombre + this.mfiltros.cpersona;

        // Enceramos los parametros
        this.tratamientoDatosComponente.mcampos.parametros = {};
        this.tratamientoDatosComponente.mcampos.parametros.nproducto = this.nproducto;
        this.tratamientoDatosComponente.mcampos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        this.tratamientoDatosComponente.mcampos.parametros.cpersona = this.mfiltros.cpersona + '|long';
        this.tratamientoDatosComponente.mcampos.parametros.ccompania = this.appService.dtoServicios.mradicacion.ccompania;

        //Parametro para no ejecutar firma de documento
        this.tratamientoDatosComponente.mcampos.firma = 'false';

        //Para presemtar la firma en docuemtnos compartidos por naturales y juridicos
        this.tratamientoDatosComponente.mcampos.parametros.firmaJuridica = true;

        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        this.tratamientoDatosComponente.mcampos.rutas = this.inicializarRutas();

        this.tratamientoDatosComponente.ejecutarFirma();
    }

    descargarNuevoReporteLavado(): void {
        let fapertura = this.mcampos.fapertura;
        //Asignacion del id de reporte licitud
        if (fapertura < this.fechaReporteLicitudActualizado) {
            this.repLicitud = 3;
        } else if (fapertura < this.fechaReporteLicitudActualizado_v2) {
            this.repLicitud = 16;
        } else {
            this.repLicitud = 19;
        }

        this.licitudComponente.mcampos.coperacion = String(this.mcampos.coperacion);
        this.licitudComponente.mcampos.idrelacionado = String(this.mcampos.coperacion);

        let info = this.cargarParametrizacionReporte(this.repLicitud);
        this.licitudComponente.mcampos.nombreReporteJasper = info.creporte;
        this.licitudComponente.mcampos.nombreArchivo = info.nombre + this.mcampos.coperacion;

        // Enceramos los parametros
        this.licitudComponente.mcampos.parametros = {};
        this.licitudComponente.mcampos.parametros.coperacion = this.mcampos.coperacion;
        this.licitudComponente.mcampos.parametros.cpersona = this.mfiltros.cpersona + '|long';
        this.licitudComponente.mcampos.parametros.nproducto = this.nproducto;
        this.licitudComponente.mcampos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        this.licitudComponente.mcampos.parametros.secdocumento = this.secuenciaDocumentoLicitud ?? 0;

        //Puntos para la firma del documento
        this.licitudComponente.mcampos.posx = info.posx;
        this.licitudComponente.mcampos.posy = info.posy;
        this.licitudComponente.mcampos.pagina = info.pag;

        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        this.licitudComponente.mcampos.rutas = this.inicializarRutas();

        this.licitudComponente.ejecutarFirma();

    }

    descargarNuevoReporteAhoProgramado(): void {

        this.contratoComponente.mcampos.coperacion = String(this.mcampos.coperacion);
        this.contratoComponente.mcampos.idrelacionado = String(this.mcampos.coperacion);

        let info = this.cargarParametrizacionReporte(this.repContrato);
        this.contratoComponente.mcampos.nombreReporteJasper = info.creporte;
        this.contratoComponente.mcampos.nombreArchivo = info.nombre + this.mcampos.coperacion;

        // Enceramos los parametros
        this.contratoComponente.mcampos.parametros = {};
        this.contratoComponente.mcampos.parametros.coperacion = this.mcampos.coperacion;
        this.contratoComponente.mcampos.parametros.cpersona = this.mfiltros.cpersona + '|long';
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

    descargarNuevoReporteTransferencia(): void {

        this.sorteoComponente.mcampos.coperacion = String(this.mcampos.coperacion);
        this.sorteoComponente.mcampos.idrelacionado = String(this.mcampos.coperacion);

        let info = this.cargarParametrizacionReporte(this.repSorteo);
        this.sorteoComponente.mcampos.nombreReporteJasper = info.creporte;
        this.sorteoComponente.mcampos.nombreArchivo = info.nombre + this.mcampos.coperacion;

        // Agregar parametros
        this.sorteoComponente.mcampos.parametros = {};
        this.sorteoComponente.mcampos.parametros.coperacionexterno = this.mcampos.coperacion;
        this.sorteoComponente.mcampos.parametros.cpersona = this.mfiltros.cpersona + '|long';
        this.sorteoComponente.mcampos.parametros.nproducto = this.nproducto;
        this.sorteoComponente.mcampos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;

        //Parametro para no ejecutar firma de documento del asesor
        this.sorteoComponente.mcampos.asesor = 'false';

        //Parametro para ejecutar firma de documento del asesor del desembolso
        this.sorteoComponente.mcampos.asesorDesembolso = true;
        this.sorteoComponente.mcampos.posxd = info.posx;
        this.sorteoComponente.mcampos.posyd = info.posy;
        this.sorteoComponente.mcampos.paginad = info.pag;

        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        this.sorteoComponente.mcampos.rutas = this.inicializarRutas();

        this.sorteoComponente.ejecutarFirma();
    }

    descargarNuevoReporteBoletos(): void {

        this.boletoComponente.mcampos.coperacion = String(this.mcampos.coperacion);
        this.boletoComponente.mcampos.idrelacionado = String(this.mcampos.coperacion);

        let info = this.cargarParametrizacionReporte(this.repBoleto);
        this.boletoComponente.mcampos.nombreReporteJasper = info.creporte;
        this.boletoComponente.mcampos.nombreArchivo = info.nombre + this.mcampos.coperacion;

        //PERMITE SUBIR DE FORMA DIRECTA EL DOCUMENTO SIN FIRMAS SOLO EL REPORTE
        this.boletoComponente.mcampos.nofirmar = true;

        // Agregar parametros
        this.boletoComponente.mcampos.parametros = {};
        this.boletoComponente.mcampos.parametros.coperacionexterno = this.mcampos.coperacion;
        this.boletoComponente.mcampos.parametros.cmoduloorigen = this.mod;

        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        this.boletoComponente.mcampos.rutas = this.inicializarRutas();
        this.boletoComponente.ejecutarFirma();
    }

    inicializarRutas() {
        return {
            anio: String(this.anioactual),
            mes: String(this.mesactual),
            dia: String(this.diaactual),
            sucursal: String(this.appService.dtoServicios.mradicacion.csucursal),
            identificacion: this.identificacion,
            solicitud: String(this.mcampos.csolicitud),
            coperacion: String(this.mcampos.coperacion)
        };
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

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

    postQueryCatalogos(resp) {
        this.cuestionarioSegDesComponent.postQueryCatalogos(resp);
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
                if (this.mcampos.tipoPersona === 'N') {
                    dataReport = this.cargarParametrizacionReporte(this.repSolicitudTresNatural);
                } else {
                    dataReport = this.cargarParametrizacionReporte(this.repSolicitudTresJuridico);
                }
                break;
            case 'N2':
                if (this.mcampos.tipoPersona === 'N') {
                    dataReport = this.cargarParametrizacionReporte(this.repSolicitudDosNatural);
                } else {
                    dataReport = this.cargarParametrizacionReporte(this.repSolicitudDosJuridico);
                }
                break;
            default:
                if (this.mcampos.tipoPersona === 'N') {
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


    //Nuevos metodos para la reimpresion de documentos
    descargarReporteAsistenciaMedica(event: any) {
        this.asistenciamedicaComponente.mcampos.coperacion = String(this.mcampos.coperacion);
        this.asistenciamedicaComponente.mcampos.idrelacionado = String(this.mcampos.coperacion);

        let info = this.cargarParametrizacionReporte(this.repAsistenciaMedica);

        let nombrereporte = "";
        let reporte = info.creporte.split(',');
        if (this.montooriginal
            > 5000) {
            nombrereporte = reporte[1];
        } else {
            nombrereporte = reporte[0];
        }

        this.asistenciamedicaComponente.jasperDocs.nombreReporteJasper = nombrereporte;
        this.asistenciamedicaComponente.jasperDocs.nombreArchivo = info.nombre + this.mcampos.coperacion;

        //Enceramos los parametros
        this.asistenciamedicaComponente.jasperDocs.parametros = {};
        this.asistenciamedicaComponente.jasperDocs.parametros.coperacion = this.mcampos.coperacion;

        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        this.asistenciamedicaComponente.mcampos.rutas = this.inicializarRutas();

        if (event === true) {
            this.asistenciamedicaComponente.jasperDocs.generaReporteCore();
        }
    }

    descargarReporteAceptacionObligacion(event?: any) {
        this.aceptaObligacionComponente.mcampos.coperacion = String(this.mcampos.coperacion);
        this.aceptaObligacionComponente.mcampos.idrelacionado = String(this.mcampos.coperacion);
        let info = this.cargarParametrizacionReporte(this.repAceptaObligacion);
        this.aceptaObligacionComponente.mcampos.nombreReporteJasper = info.creporte;
        this.aceptaObligacionComponente.mcampos.nombreArchivo = info.nombre + this.mcampos.coperacion;
        this.aceptaObligacionComponente.jasperDocs.nombreReporteJasper = info.creporte;
        this.aceptaObligacionComponente.jasperDocs.nombreArchivo = info.nombre + this.mcampos.coperacion;

        // Enceramos los parametros
        this.aceptaObligacionComponente.mcampos.parametros = {};
        this.aceptaObligacionComponente.mcampos.parametros.coperacion = this.mcampos.coperacion;
        this.aceptaObligacionComponente.mcampos.parametros.cpersona = this.mfiltros.cpersona + '|long';
        this.aceptaObligacionComponente.mcampos.parametros.nproducto = this.nproducto;
        this.aceptaObligacionComponente.mcampos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;

        //Puntos para la firma del documento
        this.aceptaObligacionComponente.mcampos.posx = info.posx;
        this.aceptaObligacionComponente.mcampos.posy = info.posy;
        this.aceptaObligacionComponente.mcampos.pagina = info.pag;

        this.aceptaObligacionComponente.mcampos.rutas = this.inicializarRutas();

        if (event === true) {
            // GeneraContratoAceptaObligacion (7-1065) pobla los datos de negocio y genera el reportebyte
            const rqMantenimiento: any = new Object();
            rqMantenimiento.CODMODULOORIGEN = this.mod;
            rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
            rqMantenimiento.cmodulo = 7;
            rqMantenimiento.ctransaccion = 1065;
            rqMantenimiento.cpersona = this.mfiltros.cpersona;
            rqMantenimiento.coperacion = this.mcampos.coperacion;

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
                        // Mostrar el PDF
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
        this.notaDebitoComponente.mcampos.coperacion = String(this.mcampos.coperacion);
        this.notaDebitoComponente.mcampos.idrelacionado = String(this.mcampos.coperacion);
        let info = this.cargarParametrizacionReporte(this.repNotaDebito);
        this.notaDebitoComponente.mcampos.nombreReporteJasper = info.creporte;
        this.notaDebitoComponente.mcampos.nombreArchivo = info.nombre + this.mcampos.coperacion;

        // Enceramos los parametros
        this.notaDebitoComponente.mcampos.parametros = {};
        this.notaDebitoComponente.mcampos.parametros.coperacion = this.mcampos.coperacion;
        this.notaDebitoComponente.mcampos.parametros.cpersona = this.mfiltros.cpersona + '|long';
        this.notaDebitoComponente.mcampos.parametros.nproducto = this.nproducto;
        this.notaDebitoComponente.mcampos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;

        //Puntos para la firma del documento
        this.notaDebitoComponente.mcampos.posx = info.posx;
        this.notaDebitoComponente.mcampos.posy = info.posy;
        this.notaDebitoComponente.mcampos.pagina = info.pag;

        this.notaDebitoComponente.mcampos.rutas = this.inicializarRutas();

        // GeneraAutorizacionNotaDebito (7-1060) pobla los datos de negocio y genera el reportebyte
        const rqMantenimiento: any = new Object();
        rqMantenimiento.CODMODULOORIGEN = this.mod;
        rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
        rqMantenimiento.cmodulo = 7;
        rqMantenimiento.ctransaccion = 1060;
        rqMantenimiento.cpersona = this.mfiltros.cpersona;
        rqMantenimiento.coperacion = this.mcampos.coperacion;

        this.appService.dtoServicios.ejecutarRestMantenimiento(rqMantenimiento, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API }).subscribe(
            resp => {
                this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false });
                if (resp.cod == 'OK') {
                    if (this.notaDebitoComponente.subirGestor) {
                        if (resp.parametrosreporte) {
                            this.notaDebitoComponente.mcampos.parametros = resp.parametrosreporte;
                            if (resp.parametrosreporte.cpersona != null) {
                                this.notaDebitoComponente.mcampos.parametros.cpersona = resp.parametrosreporte.cpersona + '|long';
                            }
                        }
                        this.notaDebitoComponente.ejecutarFirma();
                    } else {
                        this.notaDebitoComponente.jasperDocs.bytesPdf = resp.reportebyte;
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
