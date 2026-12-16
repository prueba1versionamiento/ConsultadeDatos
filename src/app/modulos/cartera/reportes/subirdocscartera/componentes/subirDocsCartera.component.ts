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
import { v4 as uuidv4 } from 'uuid';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { DocsTramitesModule } from '@cima/modulos/documentos/util/docstramites/docsTramites.module';

@Component({
    selector: 'app-reemision-docs-cartera',
    templateUrl: 'subirDocsCartera.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent, LovOperacionCarteraComponent, JasperModule, DocsTramitesModule],
})
export class SubirDocsCarteraComponent extends BaseComponent implements OnInit {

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

    @ViewChild('contratoComponente', { static: false })
    public contratoComponente: DocsTramitesComponent;

    @ViewChild('sorteoComponente', { static: false })
    public sorteoComponente: DocsTramitesComponent;

    @ViewChild('boletoComponente', { static: false })
    public boletoComponente: DocsTramitesComponent;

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
    tieneboletos = false;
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

    lreportesapertura: any[] = [];

    //PARAMETRO QUE INDICA EL PORCENTAJE DE COMPRESION DEL PDF
    porcentajeCompresion: string = null;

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
        this.addConsultaPorAlias('SOLICITUDCARTERA', ConsultaSolicitudCartera);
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
        this.tieneboletos = false;

        if (resp.cod == "OK") {
            if (typeof (resp.SOLICITUDCARTERA) != "undefined") {
                this.nproducto = resp.SOLICITUDCARTERA.mdatos.nproducto;
                this.identificacion = resp.SOLICITUDCARTERA.mdatos.identificacion;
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
        }
    }

    /**Muestra lov de operaciones de cartera. */
    mostrarLovOperacion(): void {
        if (this.estaVacio(this.mfiltros.cpersona)) {
            this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
            return;
        }
        this.mcampos.coperacion = null;
        this.lovOperacion.mfiltros.cpersona = this.mfiltros.cpersona;
        this.lovOperacion.mfiltros.firmadigital = 1;
        this.lovOperacion.showDialog();
        this.lovOperacion.consultar();
    }

    /**Retorno de lov de operacion. */
    fijarLovOperacionSelec(reg: any): void {
        this.limpiarMensajes();
        this.existeAhorroProgramado = false;
        this.mcampos.firmadigital = reg.registro.firmadigital;
        this.mcampos.coperacion = reg.registro.coperacion;
        this.mcampos.csolicitud = reg.registro.csolicitud;
        this.mcampos.csucursalope = reg.registro.csucursal;
        this.mcampos.cagenciaope = reg.registro.cagencia;
        this.mcampos.cmoneda = reg.registro.cmoneda;
        this.mcampos.nmoneda = reg.registro.nmoneda;
        this.mcampos.fapertura = reg.registro.faper;
        this.montooriginal = reg.registro.montooriginal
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

        let info = this.cargarParametrizacionReporte(this.repTablaPagos);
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

        if (this.mcampos.tipoPersona === 'N') {
            info = this.cargarParametrizacionReporte(this.repSolicitudNatural);
        } else {
            info = this.cargarParametrizacionReporte(this.repSolicitudJuridico);
        }

        this.solicitudComponente.mcampos.nombreReporteJasper = info.creporte;
        this.solicitudComponente.mcampos.nombreArchivo = info.nombre + this.mcampos.coperacion + "_" + this.mcampos.csolicitud;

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

        if (this.firmaconcodeudor == null) {
            this.validacionAnteriorNuevo();
        } else {
            this.seguroComponente.mcampos.nombreReporteJasper = '7/segurodesgravamen.jasper';
            if (this.firmaconcodeudor) {
                this.seguroComponente.agregarReporte('7/segurodesgravamenconyugue.jasper');
            }
            this.seguroComponente.mcampos.parametros.coperacion = this.mcampos.coperacion;
            this.seguroComponente.ejecutarFirma();
        }
    }

    validacionAnteriorNuevo() {
        if (this.mcampos.estadocivil == "U" || this.mcampos.estadocivil == "C") {
            this.seguroComponente.mcampos.nombreReporteJasper = '7/segurodesgravamen.jasper';
            if (this.separacionbienes && this.mcampos.estadocivil == "C") {
                if ((this.fechaSeparacionBien !== null
                    && this.mcampos.fapertura !== null
                    && this.fechaToInteger(new Date(this.fechaSeparacionBien)) > this.mcampos.fapertura)
                    || (this.mcampos.fapertura !== null
                        && this.fechaSeparacionBienParametro !== null
                        && this.mcampos.fapertura < parseInt(this.fechaSeparacionBienParametro))) {
                    this.seguroComponente.mcampos.nombreReporteJasper = '7/segurodesgravamen.jasper';
                } else {
                    //this.jaspersolicitudcredito.nombreReporteJasper = '7/segurodesgrabamen.jasper';
                    this.seguroComponente.mcampos.nombreReporteJasper = '7/segurodesgravamen.jasper';
                }
            } else {
                if (this.seguroDesgravamentConyugue) {
                    this.seguroComponente.agregarReporte('7/segurodesgravamenconyugue.jasper');
                }
            }
        }
        else
            //this.jaspersolicitudcredito.nombreReporteJasper = '7/segurodesgrabamen.jasper';
            this.seguroComponente.mcampos.nombreReporteJasper = '7/segurodesgravamen.jasper';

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

    descargarNuevoReporteBoletos(event: any): void {

        this.boletoComponente.mcampos.coperacion = String(this.mcampos.coperacion);
        this.boletoComponente.mcampos.idrelacionado = String(this.mcampos.coperacion);

        let info = this.cargarParametrizacionReporte(this.repBoleto);
        this.boletoComponente.jasperDocs.nombreReporteJasper = info.creporte;
        this.boletoComponente.jasperDocs.nombreArchivo = info.nombre + this.mcampos.coperacion;

        // Agregar parametros
        this.boletoComponente.jasperDocs.parametros.coperacionexterno = this.mcampos.coperacion;
        this.boletoComponente.jasperDocs.parametros.cmoduloorigen = this.mod;

        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        this.boletoComponente.mcampos.rutas = this.inicializarRutas();

        if (event === true) {
            this.boletoComponente.jasperDocs.generaReporteCore();
        }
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

        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {
        let reportesapertura = resp.REPORTESAPERTURA;
        if (reportesapertura && !this.estaVacio(reportesapertura)) {
            this.lreportesapertura = reportesapertura;
        }

        if (resp.PORCENCOMPRESION) {
            this.porcentajeCompresion = resp.PORCENCOMPRESION?.texto;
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

}
