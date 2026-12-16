import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { LovOperacionCarteraComponent } from '../../../lov/operacion/componentes/lov.operacionCartera.component';
import { DocsTransaccionComponent } from '@cima/modulos/documentos/util/docstransaccion/componentes/docsTransaccion.component';
import { environment } from 'src/environments/environment.prod';
import { ConsultaGenericaService } from '@cima/util/servicios/consultagenerica/consultaGenerica.service';
import { formatDate } from '@angular/common';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { DocsTramitesModule } from '@cima/modulos/documentos/util/docstramites/docsTramites.module';
import { DocsTransaccionModule } from '@cima/modulos/documentos/util/docstransaccion/docsTransaccion.module';

@Component({
    selector: 'app-reimpresion-credito-digital-docs',
    templateUrl: 'reimpresioncreditodigitaldocs.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent, LovOperacionCarteraComponent, JasperModule, DocsTramitesModule, DocsTransaccionModule],
})
export class ReimpresionCreditoDigitalDocsComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: false })
    private readonly lovPersonas: LovPersonasComponent;

    @ViewChild(LovOperacionCarteraComponent, { static: false })
    private readonly lovOperacion: LovOperacionCarteraComponent;

    @ViewChild(JasperComponent, { static: false })
    public jasperlogfactec: JasperComponent;

    @ViewChild('docscreditopreaprobado', { static: false })
    public docscreditopreaprobado: JasperComponent;

    @ViewChild(DocsTransaccionComponent, { static: true })
    docsportransaccion: DocsTransaccionComponent;

    public lnivel: SelectItem[] = [{ label: '...', value: null }];
    mostrarDialogoReporte: boolean = false;
    public elementosCoincidentes: any[] = [];

    montooriginal = 0;


    //Seccion para la imrpesion de reportes por aws
    identificacion: string = null;
    nproducto: string = null;
    escartera: boolean = true;
    cdocumentoCarteraTablaPagos: number = 2;
    cdocumentoCarteraLiquidacion: number = 5;
    //Este codigo hace referencia a la tabla CARTERADOCUMENTOPARAM
    cdocumentoCarteraPoliticasPrivacidad: number = 14;
    cdocumentoCarteraTerminoCondiciones: number = 15;
    cdocumentoCarteraRegistroCivil: number = 16;

    //CONTROL DE REPORTES A PRESENTAR EN PANTALLA
    repTablaPagos: number = 1;
    repLiquidacion: number = 2;
    repPoliticas: number = 3;
    repTerminosCondiciones: number = 4;
    repRegistroCivil: number = 5;

    lreportesapertura: any[] = [];
    lgarante: any[] = [];
    private api_key_zima_digital
    mostrarDescargar: boolean = true;
    mostrarTabDocsGeneral: boolean = true;
    lLogsFacetec: any[];
    mostrarDocLogs: boolean = false;

    csecparampolitica = 165;
    csecparamtermino = 166;
    csecparamliquidacion = 167;
    csecparamtablapagos = 168;

    constructor(router: Router, appService: AppService, private readonly consultaGenericaService: ConsultaGenericaService) {
        super(router, appService, 'TdocTipoRegistro', 'CARTERAVENCIDA', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.mfiltros.ffin = this.fechaactual;
        this.componentedocs = this.docsportransaccion;
        this.componentedocs.cmodulodocs = this.mod;
        this.componentedocs.ctransacciondocs = 616;
    }

    ngAfterViewInit() {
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
            "j.csolicitud = ": this.mcampos.csolicitud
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
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        if (resp.cod == "OK") {
            if (typeof (resp.SOLICITUDCARTERA) != "undefined") {
                this.nproducto = resp.SOLICITUDCARTERA.mdatos.nproducto;
                this.identificacion = resp.SOLICITUDCARTERA.mdatos.identificacion;
            }

            if (typeof (resp.PERNATURALCARTERA) != "undefined") {
                if (resp.PERNATURALCARTERA != null && typeof (resp.PERNATURALCARTERA.estadocivilcdetalle) != "undefined") {
                    this.mcampos.estadocivil = resp.PERNATURALCARTERA.estadocivilcdetalle;
                }
            }
        }
    }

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
            this.mfiltros.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
            this.mcampos.tipoPersona = reg.registro.tp;
            this.mcampos.ccompania = reg.registro.ccompania;
            this.mcampos.identificacion = reg.registro.identificacion;
            this.mostrarLovOperacion();
            this.lovOperacion.consultar();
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
        this.lovOperacion.mfiltros.cusuariodesembolso = 'BDW'
        this.lovOperacion.showDialog();
    }

    /**Retorno de lov de operacion. */
    fijarLovOperacionSelec(reg: any): void {
        this.limpiarMensajes();
        this.mcampos.firmadigital = reg.registro.firmadigital;
        this.mcampos.coperacion = reg.registro.coperacion;
        this.mcampos.csolicitud = reg.registro.csolicitud;
        this.mcampos.csucursalope = reg.registro.csucursal;
        this.mcampos.cagenciaope = reg.registro.cagencia;
        this.mcampos.cmoneda = reg.registro.cmoneda;
        this.mcampos.nmoneda = reg.registro.nmoneda;
        this.mcampos.fapertura = reg.registro.faper;
        this.montooriginal = reg.registro.montooriginal;

        this.componentedocs.cmodulodocs = this.mod;
        this.componentedocs.ctransacciondocs = '616';
        this.componentedocs.valoridrelacionado = this.mcampos.coperacion;
        this.componentedocs.consultarDocumentos();

        if (this.mcampos.csolicitud == null) {
            this.consultarpersona();
        } else {
            this.consultar();
        }
        this.ConsultarUUID();
        this.mostrarDocLogs = false;
    }


    mostrarDialogoReportes() {
        if (this.mcampos.coperacion == undefined || this.mcampos.coperacion == null) {
            this.mostrarMensajeError('NO EXISTE CODIGO DE COPERACIÓN')
        } else {
            super.consultar();
            this.mostrarDialogoReporte = true;
        }

    }

    cerrarDialogoReportes() {
        this.mostrarDialogoReporte = false;

    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaReporteConsulta = super.crearConsulta('TcarReportesApertura', 'Y', 't.pk', null, null, { pk_ctransaccion: this.tran, activo: 1 });
        consultaReporteConsulta.cantidad = 50;
        this.addConsultaCatalogos('REPORTESAPERTURA', consultaReporteConsulta, null, null);

        const mfiltroparametros = {
            "pk_codigo": "API-KEY-ZIMA-DIGITAL"
        };
        const consultaParametros = super.crearConsulta('TcarParametros', 'Y', 't.nombre', mfiltroparametros, null, null);
        this.addConsultaCatalogos('TCARPARAMETROS', consultaParametros, null, null);

        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {
        let reportesapertura = resp.REPORTESAPERTURA;
        if (reportesapertura && !this.estaVacio(reportesapertura)) {
            this.lreportesapertura = reportesapertura;
        }
        if (!this.estaVacio('TCARPARAMETROS')) {
            this.api_key_zima_digital = resp.TCARPARAMETROS[0].texto;
        }
    }

    consultarLogFacetec() {
        if (this.estaVacio(this.mcampos.uuid)) {
            this.mostrarMensajeError('UUID NO ENCONTRADO');
            return;
        }

        let consulta: any = {
            "identificacion": this.estaVacio(this.mcampos.uuid) ? null : this.mcampos.uuid
        };
        this.ejecutaConsulta(environment.ZIMA_DIGITAL_API + `/consultas-log/por-identificacion-fechas`, consulta, true);
    }

    ejecutaConsulta(url: string, consulta: any, loading: boolean) {
        let cabeceraPeticionServApi: any = { "cc": environment.ccanal, "ZIMA-API-KEY": this.api_key_zima_digital };
        this.consultaGenericaService.ejecutarConsultaGenericaPost(url, consulta, loading, cabeceraPeticionServApi).subscribe({
            next: (resp: any) => {
                if (resp.cod != 'OK') {
                    return;
                }
                this.lregistros = resp.LCONSULTAVALIDACION;
                this.maptoDatos();
            }
            ,
            error: (error: any) => {
                this.appService.dtoServicios.manejoError(this.tabid, error);
            }
        });
    }

    public descargarReporte(): void {
        if (this.estaVacio(this.mcampos.uuid)) {
            this.mostrarMensajeError("CONSULTAR CREDITO PRE APROBADO PARA GENERAR EL REPORTE DE LOGS");
            return;
        }
        this.docsportransaccion = null;
        this.jasperlogfactec.encerar();
        this.jasperlogfactec.nombreReporteJasper = '7/logsfacetec.jasper';
        this.jasperlogfactec.nombreArchivo = 'LOGS_TRANSACCIONAL_' + this.mcampos.identificacion;
        //Agregar parametros
        this.jasperlogfactec.agregarparametrosgenerales();
        this.jasperlogfactec.agregarParametrosCore();
        this.jasperlogfactec.parametros.identificacion = this.mcampos.identificacion;
        this.jasperlogfactec.parametros.uuid = this.mcampos.uuid;
        this.jasperlogfactec.parametros.ldsourcedetail = this.lLogsFacetec;
        this.jasperlogfactec.generaReporteCore();
    }

    maptoDatos() {
        this.lLogsFacetec = [];
        this.lregistros.forEach((log: any) => {
            let tramaenviadoenroll: any;
            let tramaenviadomatch: any;
            let tresDLivenness: any;
            if (log.ctipopeticion === 2 && log.origen === "FACETEC") {
                tramaenviadoenroll = JSON.parse(log.tramaenviado);
                tresDLivenness = JSON.parse(log.tramarespuesta)
            }
            if (log.ctipopeticion === 3 && log.origen === "FACETEC") {
                tramaenviadomatch = JSON.parse(log.tramaenviado);
            }

            this.lLogsFacetec.push({
                ccanal: log.ccanal,
                cmodulo: log.cmodulo,
                comentario: log.comentario,
                ctipopeticion: log.ctipopeticion,
                ctransaccion: log.ctransaccion,
                fejecucion: log.fejecucion,
                freal: formatDate(log.freal, 'yyyy-MM-dd HH:mm:ss', 'en-US'),
                identificacion: log.identificacion,
                idrelacionadocore: log.idrelacionadocore,
                ip: log.ip,
                matchlevel: log.matchlevel,
                origen: log.origen,
                pk: log.pk,
                procesado: log.procesado ? "PROCESADO" : "FALLÓ",
                tiempofacetec: log.tiempofacetec,
                tipopeticion: log.tipopeticion,
                tramaenviado: log.tramaenviado,
                tramarespuesta: log.tramarespuesta,
                tramiteexterno: log.tramiteexterno,
                useragent: log.useragent,
                fotopruebavida: this.estaVacio(tramaenviadoenroll) ? null : tramaenviadoenroll.lowQualityAuditTrailImage,
                fotoregcivil: this.estaVacio(tramaenviadomatch) ? null : tramaenviadomatch.image,
                livenness: this.estaVacio(tresDLivenness) ? null : tresDLivenness.faceScanSecurityChecks !== null && tresDLivenness.faceScanSecurityChecks.faceScanLivenessCheckSucceeded ? "PASÓ" : " NO PASÓ",
                csistemaexterno: log.csistemaexterno,
                dispositivoorigen: log.dispositivoorigen
            });
            if (this.lregistros.length === this.lLogsFacetec.length) {
                this.mostrarDocLogs = true;
            }
        });
    }

    public ConsultarUUID() {
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'DATOSLOGFCT';
        rqConsulta.idrelacionadocore = this.mcampos.coperacion;
        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe({
                next: resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    if (resp.uuid != null && resp.uuid !== undefined) {
                        this.mcampos.uuid = resp.uuid;
                        this.consultarLogFacetec();
                    }
                },
                error: error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                }
            });
    }

    descargarDocsReporte(documento: any): void {
        const rqCMantenimiento: any = new Object();
        rqCMantenimiento.cmodulo = this.mod;
        rqCMantenimiento.ctransaccion = this.tran;
        rqCMantenimiento.csecuenciaparam = documento.csecuenciaparam;
        rqCMantenimiento.coperacion = this.mcampos.coperacion;
        rqCMantenimiento.cpersona = this.mfiltros.cpersona;

        this.appService.dtoServicios.ejecutarRestMantenimiento(rqCMantenimiento, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe({
                next: resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    const bytes = resp.reportebyte;
                    if (resp.cod === "OK" && bytes) {
                        this.docscreditopreaprobado.bytesPdf = bytes;
                        this.docscreditopreaprobado.mostrarDialogoGenerico = true;
                        this.componentedocs.consultarDocumentos();
                    }
                },
                error: error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                }
            });
    }
}
