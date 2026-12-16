import { Component, OnInit, AfterViewInit, ViewChild, EventEmitter, Input, Output } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { DocumentoAlfresco } from '../../documentoAlfresco';
import { environment } from 'src/environments/environment';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { FileUpload } from 'primeng/fileupload';
import { CompresionPdfComponent } from '@cima/util/componentes/compresionpdf/componenetes/compresionpdf.component';

@Component({
    selector: 'app-docs-tramites',
    templateUrl: 'docsTramites.html',
    styles: [`
        :host ::ng-deep {
            .nowrapfile .p-button-label {
                width: 5rem;
                overflow: hidden;
                white-space: nowrap;
                text-overflow: ellipsis;
             }
        }
  `],
    standalone: false
})
export class DocsTramitesComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('jasperDocsTramites', { static: false })
    public jasperDocs: JasperComponent;

    @ViewChild(FileUpload) fileUpload: FileUpload;

    @ViewChild(CompresionPdfComponent, { static: false }) compresionPdf: CompresionPdfComponent;

    @Input()
    componenteprincipal: BaseComponent = null;

    @Input()
    mostrarSubir = true;

    @Input()
    mostrarDescargar = true;

    @Input()
    mostrarVer = true;

    @Input()
    labelReporte = "";

    @Input()
    cdocumentotarea: number = 0;

    @Input()
    cpersona: number = null;

    @Input()
    mostrarExcel: boolean = false;

    @Input()
    escartera: boolean = false;

    @Input()
    estarjeta: boolean = false;

    @Input()
    esplazo: boolean = false;

    @Input()
    reemision: boolean = false;

    //PARA PRODUCTOS DIGITALES
    @Input()
    esdigital: boolean = false;

    //CONTROL ADICIONAL PARA SUBIR AL GESTOR DESDE EL COMPONENTE PADRE
    @Input()
    validacionAdional: boolean = true;

    //EN CASO DE TRATARSE DE UN ARRRAY O UNA TABLA SE DEBE PASAR EL ITEM DE LA TABLA
    @Input()
    reg: any = null;

    //CONTROL PARA MOSTRAR SOLO BOTONES DE DESCARGA Y VISUALIZACION
    @Input()
    readOnlyDoc: boolean = false;

    //MESAJE PARA MOSTRAR EN MODO readOnlyDoc AL NO EXISTIR DOCUMENTO
    @Input()
    mensaje: string = "EL documento requiere remisión";

    //VARIABLE PARA CONTROLAR LA EJECUCION DE LA ESPECIE
    generarespecie: boolean = false;

    //VARIABLE PARA CONTROLAR LA REEMISION CUANO FIINALIZA EL PROCESO
    reemisionFinalizada: boolean = false;

    //MOSTRAR BOTONES DE FORMULARIO P-DIALOG
    mostrarFooter: boolean = false;

    //ALMACENAR EL FILE DEL DOCUMENTO DE FORMA TEMPORAL
    archivoFile: File = null;

    //PARAMETRO QUE CONTROLA EL TEMPLATE DE SOLO SUBIR ARCHIVOS
    @Input()
    uploadOnlyDoc: boolean = false;

    //PARAMETRO QUE INDICA EL PORCENTAJE DE COMPRESION DEL PDF
    @Input() porcentajeCompresion: string = null;


    @Output() genReporte = new EventEmitter();

    public lDocuments = [];

    public mostrarDialogoVisor = false;

    public mostrarDialogoEspecie = false;

    public pdfSrc: any;

    public page = 1;

    public rotacion = 0;

    public esRequerido = true;

    public disabledButtonPDF: boolean = false;

    public tooltipdoc: string = "";

    public ltareaDocsParam: any[] = [];

    ctipodocumento: Number = null;

    idtareadocumento: Number = null;

    subirGestor: boolean = false;

    @Input()
    tareaid: Number = null;

    @Input()
    ctarea: Number = null;

    //METODO QUE PERMITE EL FIRMADO DEL DOCUMENTO
    @Input()
    metododescargar = 'firmareporte';

    //METODO QUE PERMITE LA DESCARGA DEL DOCUMENTO SIN FIRMA ES DECIR MANUAL
    @Input()
    metododescargarJasper = 'metodoDescarga';

    //VARIABLE NOS PERMITE CONOCER SI EL ARCHIVO DEBE DESCARGARSE
    @Input()
    firma: boolean = true;

    @Input()
    coperacion: string = null;

    @Input()
    csolicitud: string = null;

    @Input()
    parametros: ParametrosConfig = null;

    public grabadolicitudFondos = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'DOCUMENTPARAM', true, false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros);
        if (!this.estaVacio(this.parametros)) {
            this.initparametros();
        }
    }

    ngAfterViewInit() {
        this.consultar();
    }

    consultar() {
        this.cargarTareaDocumetosParam();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    //PREGUNTAR  QUE HACE EL GENREPORTE
    public postQuery(resp: any) {
        //realizamos la validacion de que existe la parametrizacion de documentos
        if (resp.DOCUMENTOSREGISTROPARAM && resp.DOCUMENTOSREGISTROPARAM[0]) {
            const registro = resp.DOCUMENTOSREGISTROPARAM[0];
            this.subirGestor = this.validacionAdional ? registro.mdatos.subirgestor : this.validacionAdional;
        }

        //Al encontrarse inabilitado no se ejecutan las validaciones
        if (this.subirGestor) {
            if (!this.estaVacio(resp.DOCUMENTOSREGISTROPARAM)) {
                if (this.presentarBotonVisor(resp?.DOCUMENTOSREGISTROPARAM?.[0])) {
                    this.genReporte.emit();
                }
            }
        }

        super.postQueryEntityBean(resp);
    }

    public inicio() {
        this.rotacion = 0;
    }

    public next() {
        this.rotacion = this.rotacion + 90;
        if (this.rotacion === 360) {
            this.rotacion = 0;
        }
    }

    public previous() {
        if (this.rotacion === -360) {
            this.rotacion = 0;
        }
        this.rotacion = this.rotacion - 90;
    }

    public base64ToArrayBuffer(base64) {
        const binary_string = window.atob(base64);
        const len = binary_string.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
            bytes[i] = binary_string.charCodeAt(i);
        }
        return bytes.buffer;
    }

    public visualizarDocumento(reg: any) {
        let tdocreg = (reg !== undefined && Array.isArray(reg)) ? reg[0] : reg;
        const doc = this.buscarDocumentoAlfresco(tdocreg);
        let pathDoc = (!this.estaVacio(tdocreg.almacenars3) && tdocreg.almacenars3) ? tdocreg.xpaths3 : tdocreg.xpathdocumento;

        if (this.estaVacio(pathDoc) && this.estaVacio(tdocreg.carchivo)) {
            if (doc != null && doc.nombre.lastIndexOf('.pdf') < 0) {
                this.mostrarMensajeWarn('SOLO SE PUEDE VISUALIZAR ARCHIVOS PDF O CONVERTIDOS');
                return;
            }
            if (doc != null && doc.archivobytes != null) {
                this.pdfSrc = this.base64ToArrayBuffer(doc.archivobytes);
                this.mostrarDialogoVisor = true;
                return;
            }
            this.mostrarMensajeError('DOCUMENTO NO SUBIDO');
            return;
        }
        this.downloadDocumentByXPathLocation(tdocreg, doc, true);
    }

    public descargarDocumento(reg: any) {
        let tdocreg = (reg !== undefined && Array.isArray(reg)) ? reg[0] : reg;
        const doc = this.buscarDocumentoAlfresco(tdocreg);
        if (doc != null && doc.archivobytes != null) {
            this.descargarBytes(doc.archivobytes, null, doc.nombre);
            return;
        }
        this.downloadDocumentByXPathLocation(tdocreg, doc, false);
    }

    public downloadDocumentByXPathLocation(tdocreg: any, doc: DocumentoAlfresco, esvisor: boolean, esdocproceso = false) {
        const rqConsulta: any = new Object();
        rqConsulta.CODMODULOORIGEN = this.mod;
        rqConsulta.CODTRANSACCIONORIGEN = this.tran;
        rqConsulta.cmodulo = '36';
        rqConsulta.ctransaccion = '50';
        rqConsulta.CODIGOCONSULTA = 'CONSULTADOCUMENTOS';
        rqConsulta.accion = 'downloadDocumentByXPathLocation';

        //Verificamos si esta almacenado en Aws S3
        rqConsulta.xPathLocation = (!this.estaVacio(tdocreg.almacenars3) && tdocreg.almacenars3) ? tdocreg.xpaths3 : tdocreg.xpathdocumento;
        rqConsulta.cdocumento = tdocreg.pk;

        if (doc == null) {
            rqConsulta.descargadocalfresco = true;
        }
        if (esvisor) {
            rqConsulta.convertir = true;
        }

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe({
                next: resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }

                    if (resp.documentoalfresco != null) {
                        doc = new DocumentoAlfresco('', '');
                        doc = Object.assign(doc, resp.documentoalfresco);
                        doc.cdocumento = tdocreg.pk;
                        doc.csecuenciaparam = tdocreg.csecuenciaparam;
                        doc.idrelacionado = tdocreg.idrelacionado;
                        if (!esdocproceso) {
                            this.lDocuments.push(doc);
                        }
                    }

                    if (resp.documentodescargado != null) {
                        if (esvisor) {
                            if ((doc != null && doc.nombre.lastIndexOf('.pdf') >= 0) || resp.convertido) {
                                if (esdocproceso) {
                                    doc.archivobytes = resp.documentodescargado;
                                }
                                this.pdfSrc = this.base64ToArrayBuffer(resp.documentodescargado);
                                this.mostrarDialogoVisor = true;
                            } else {
                                if (doc.nombre.lastIndexOf('.pdf') < 0) {
                                    this.mostrarMensajeWarn('SOLO SE PUEDE VISUALIZAR ARCHIVOS PDF O CONVERTIDOS');
                                    return;
                                }
                            }
                        } else {
                            this.descargarBytes(resp.documentodescargado, null, doc.nombre);
                        }
                    } else {
                        this.mostrarMensajeInfo('DOCUMENTO AUN NO DISPONIBLE EN EL GESTOR DOCUMENTAL');
                    }
                },
                error: error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                }
            });
    }



    //validacion de datos
    public presentarBotonVisor(reg: any): boolean {
        let tdocreg = (reg !== undefined && Array.isArray(reg)) ? reg[0] : reg;
        const doc = this.buscarDocumentoAlfresco(tdocreg);
        let pathDoc = (!this.estaVacio(tdocreg.almacenars3) && tdocreg.almacenars3) ? tdocreg.xpaths3 : tdocreg.xpathdocumento;

        if (pathDoc != null || tdocreg.carchivo != null || doc != null || (doc != null && doc.archivobytes != null)) {
            return true;
        }
        return false;
    }

    public buscarDocumentoAlfresco(tdocreg: any): DocumentoAlfresco {
        for (const i in this.lDocuments) {
            if (this.lDocuments.hasOwnProperty(i)) {
                const doc: DocumentoAlfresco = this.lDocuments[i];
                if (doc.cdocumento === tdocreg.pk) {
                    return doc;
                }
            }
        }
        return null;
    }

    //retornar informacion del documento param ==> aqui hacer metodo para ejecutar la firma en el padre
    public crearReporte(reg): void {
        let tdocreg = (reg !== undefined && Array.isArray(reg)) ? reg[0] : reg;
        this.ctipodocumento = tdocreg.mdatos.ctipodocumento;
        this.cdocumentotarea = tdocreg.mdatos.cdocumentotarea;
        if (!this.estaVacio(this.reg)) {
            this.componenteprincipal.componentehijo[this.metododescargar](this.reg);
        } else {
            this.componenteprincipal.componentehijo[this.metododescargar]();
        }
    }


    public generarReporteJasper(): void {
        let reg = this.lregistros[0];
        //SI NO EXISTE PARAMETRIZACION SE ASUME COMO UN PDF NORMAL
        if (this.estaVacio(reg)) {
            this.jasperDocs.parametros.firmaGestor = false;
            if (!this.estaVacio(this.reg)) {
                this.componenteprincipal.componentehijo[this.metododescargarJasper](true, this.reg);
            } else {
                this.componenteprincipal.componentehijo[this.metododescargarJasper](true);
            }

        } else {
            this.ctipodocumento = reg.mdatos.ctipodocumento;
            this.cdocumentotarea = reg.mdatos.cdocumentotarea;
            //SE REALIZA LA CARGA DE INFORMACION Y EJECUCION DEL JASPER REPORTS
            //AL NO SUBIR AL GESTOR LAS FIRMAS QR NO DEBEN PRESENTARSE
            //VERIFICA SI EL ARCHIVO REQUIERE FIRMA MANUAL
            this.jasperDocs.parametros.firmaGestor = !this.firma ? this.firma : this.subirGestor;
            if (!this.estaVacio(this.reg)) {
                this.componenteprincipal.componentehijo[this.metododescargarJasper](true, this.reg);
            } else {
                this.componenteprincipal.componentehijo[this.metododescargarJasper](true);
            }
        }
    }



    ejecutarFirma(rqmantenimientolicitud: any = {}) {
        //si existe parametrizacion se ejecuta la firma de forma normal
        if (this.subirGestor) {
            if (this.mcampos.parametros) {
                this.mcampos.parametros.firmaGestor = true;
            } else {
                this.mcampos.parametros = {}
                this.mcampos.parametros.firmaGestor = true;
            }
            this.rqMantenimiento = rqmantenimientolicitud;
            this.rqMantenimiento['CODMODULOORIGEN'] = this.mod;
            this.rqMantenimiento['CODTRANSACCIONORIGEN'] = this.tran;
            this.rqMantenimiento['cmodulo'] = '36';
            this.rqMantenimiento['ctransaccion'] = '70';
            this.rqMantenimiento['mdatos'] = this.mcampos;
            this.rqMantenimiento['ctipodocumento'] = this.ctipodocumento;
            this.rqMantenimiento['idtareadocumento'] = this.cdocumentotarea;
            this.rqMantenimiento['ctarea'] = this.ctarea;
            this.rqMantenimiento['idtarea'] = this.tareaid;
            this.rqMantenimiento['reemision'] = this.reemision;
            this.rqMantenimiento['coperacion'] = this.coperacion;
            this.rqMantenimiento['idcpersona'] = this.cpersona;
            this.rqMantenimiento['generarespecie'] = this.generarespecie;
            this.rqMantenimiento['firmaGestor'] = true;

            ///AGREGA LA PARAMETRIZACION PRINCIPAL PARA GUARDAR EN SU TABLA CORRESPONDIENTE
            if (this.escartera) {
                this.rqMantenimiento.mdatos.firmaCartera = this.escartera
            }

            if (this.esplazo) {
                this.rqMantenimiento.mdatos.firmaPlazo = this.esplazo
            }

            this.appService.dtoServicios.ejecutarRestMantenimiento(this.rqMantenimiento, { tabindex: this.tabindex, baseurl: environment.ZIMA_TRAMITES_API })
                .subscribe({
                    next: (resp) => {
                        this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: true });
                        if (resp.cod === 'OK') {
                            this.pdfSrc = this.base64ToArrayBuffer(resp.reportebyte);
                            this.mostrarDialogoVisor = true;
                            this.cargarRegistrosFirma(resp.tdoctiporegistro);
                            if (this.reemision) {
                                this.reemisionFinalizada = true;
                            }

                            if (this.generarespecie && this.mostrarDialogoEspecie) {
                                this.mostrarDialogoEspecie = false;
                            }

                            if (!this.grabadolicitudFondos) {
                                this.grabadolicitudFondos = true;
                            }

                            if (!this.estaVacio(resp.msgadvertencia)) {
                                this.mostrarMensajeWarn(resp.msgadvertencia);
                            }
                        }
                    },
                    error: (error) => {

                    }
                });
        } else {
            //caso contrario solo genera el reporte
            this.jasperDocs.nombreReporteJasper = this.mcampos.nombreReporteJasper;
            this.jasperDocs.nombreArchivo = this.mcampos.nombreArchivo;
            //Agregar parametros
            this.jasperDocs.parametros = this.mcampos.parametros;
            this.jasperDocs.parametros.nusuario = this.appService.dtoServicios.mradicacion['np'];
            //AL NO SUBIR AL GESTOR LAS FIRMAS QR NO DEBEN PRESENTARSE
            this.jasperDocs.parametros.firmaGestor = false;
            this.jasperDocs.parametros.firmaGestorCondicional = this.mcampos.parametros?.firmaGestorCondicional ?? false;
            if (this.generarespecie) {
                this.jasperDocs.rqMantenimiento.csucursalespecie = this.rqMantenimiento.csucursalespecie;
                this.jasperDocs.rqMantenimiento.cagenciaespecie = this.rqMantenimiento.cagenciaespecie
                this.jasperDocs.rqMantenimiento.ctipoespecie = this.rqMantenimiento.ctipoespecie
                this.jasperDocs.rqMantenimiento.coperacionespecie = this.rqMantenimiento.coperacionespecie
                this.jasperDocs.rqMantenimiento.numespecie = this.rqMantenimiento.numespecie
                this.jasperDocs.generaReporteCore(0, 102, 'REPORTE GENERADO', true);
            } else {
                this.jasperDocs.generaReporteCore();
            }
        }
    }

    cargarRegistrosFirma(reg: any) {
        this.lregistros[0].pk = reg.pk;
        this.lregistros[0].carchivo = reg.carchivo;
    }


    private cargarTareaDocumetosParam() {
        const rqConsulta: any = new Object();
        rqConsulta.CODMODULOORIGEN = this.mod;
        rqConsulta.CODTRANSACCIONORIGEN = this.tran;
        rqConsulta.cmodulo = '36';
        rqConsulta.ctransaccion = '60';
        rqConsulta.ctarea = this.ctarea;
        rqConsulta.idtarea = this.tareaid;
        rqConsulta.escartera = this.escartera;
        rqConsulta.estarjeta = this.estarjeta;
        rqConsulta.esplazo = this.esplazo;
        rqConsulta.coperacion = this.coperacion;
        rqConsulta.csolicitud = this.csolicitud;
        rqConsulta.cdocumentotarea = this.cdocumentotarea;
        rqConsulta.idcpersona = this.cpersona;
        rqConsulta.CODIGOCONSULTA = 'CONSULTADOCUMENTOSTRAMITE';
        rqConsulta.esdigital = this.esdigital;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_TRAMITES_API })
            .subscribe({
                next: resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    resp[this.alias] = resp.DOCUMENTOSREGISTROPARAM;
                    this.postQuery(resp);

                },
                error: error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                }
            });
    }


    //METODO PARA SUBIR EL ARCHIVO
    public listenerUpload(event, reg) {
        let item = (reg !== undefined && Array.isArray(reg)) ? reg[0] : reg;
        //COMO LOS DOCUMENTOS SE SUBEN CON UNA PARAMETRIZACION SE REQUIERE LLENAR LOS MDATOS MAS NO LA IMPRESION DEL DOCUMENTO
        this.componenteprincipal.componentehijo[this.metododescargarJasper](false);

        const file = event.files[0];
        this.tooltipdoc = file.name;
        this.nombreArchivoGeneral = file.name;

        // Llenamos las variables para el mantenimiento
        this.ctipodocumento = item.mdatos.ctipodocumento;
        this.cdocumentotarea = item.mdatos.cdocumentotarea;

        this.compresionPdf.subirPdfenPedazosParaComprimirWS(file, null, this.porcentajeCompresion);

    }

    subirDocumento(extension: string) {
        this.rqMantenimiento['CODMODULOORIGEN'] = this.mod;
        this.rqMantenimiento['CODTRANSACCIONORIGEN'] = this.tran;
        this.rqMantenimiento['cmodulo'] = '36';
        this.rqMantenimiento['ctransaccion'] = '70';
        this.rqMantenimiento['mdatos'] = this.mcampos;
        this.rqMantenimiento['ctipodocumento'] = this.ctipodocumento;
        this.rqMantenimiento['idtareadocumento'] = this.cdocumentotarea;
        this.rqMantenimiento['ctarea'] = this.ctarea;
        this.rqMantenimiento['idtarea'] = this.tareaid;
        this.rqMantenimiento['base64'] = '';
        this.rqMantenimiento['extension'] = extension;
        this.rqMantenimiento['firmaManual'] = true;
        this.rqMantenimiento['reemision'] = this.reemision;
        this.rqMantenimiento['idcpersona'] = this.cpersona;
        this.rqMantenimiento['coperacion'] = this.coperacion;

        //NOMBRE DE ARCHIVO
        this.mcampos.nombreArchivo = this.jasperDocs.nombreArchivo;

        ///AGREGA LA PARAMETRIZACION PRINCIPAL PARA GUARDAR EN SU TABLA CORRESPONDIENTE
        if (this.escartera) {
            this.rqMantenimiento.mdatos.firmaCartera = this.escartera
        }

        if (this.esplazo) {
            this.rqMantenimiento.mdatos.firmaPlazo = this.esplazo
        }

        this.appService.dtoServicios.ejecutarRestMantenimientoFile(this.archivoFile, this.rqMantenimiento, { tabindex: this.tabindex, baseurl: environment.ZIMA_TRAMITES_API })
            .subscribe({
                next: (resp) => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: true });
                    if (resp.cod === 'OK') {

                        setTimeout(() => {
                            //this.pdfSrc = this.base64ToArrayBuffer(base64);
                            this.mostrarDialogoVisor = true;
                        }, 10);

                        this.cargarRegistrosFirma(resp.tdoctiporegistro);
                        this.genReporte.emit();
                        if (this.reemision) {
                            this.reemisionFinalizada = true;
                        }
                    }
                    this.archivoFile = null;
                    this.tooltipdoc = "";
                    this.mostrarFooter = false;
                    this.fileUploadClear()
                },
                error: (error) => {
                    this.fileUploadClear()
                }
            });
    }

    generaReporteCoreLicitud(cpersona: number, numerolicitud: string, valorefectivo: string, valorcheque: string, tipotransaccion: number,
        origenfondo: string, destinofondo: string, observacionlicitud: string, tipoidentipersonatran?: string,
        identipersonatran?: string, nombrepersonatran?: string, motivotransferencia?: number, motivotransotros?: string): void {

        if (this.subirGestor) {
            const rqmantenimiento = this.parametrosGeneraReporteCoreLicitud(cpersona, numerolicitud, valorefectivo, valorcheque, tipotransaccion,
                origenfondo, destinofondo, observacionlicitud, tipoidentipersonatran, identipersonatran, nombrepersonatran, motivotransferencia, motivotransotros);
            this.ejecutarFirma(rqmantenimiento);
        } else {
            this.jasperDocs.nombreReporteJasper = this.mcampos.nombreReporteJasper;
            this.jasperDocs.nombreArchivo = this.mcampos.nombreArchivo;
            //Agregar parametros
            this.jasperDocs.parametros = this.mcampos.parametros;

            if (!this.jasperDocs.grabadolicitudFondos) {
                this.jasperDocs.grabadolicitudFondos = this.grabadolicitudFondos;
            }
            //AL NO SUBIR AL GESTOR LAS FIRMAS QR NO DEBEN PRESENTARSE
            this.jasperDocs.parametros.firmaGestor = false;
            this.jasperDocs.generaReporteCoreLicitud(cpersona, numerolicitud, valorefectivo, valorcheque, tipotransaccion,
                origenfondo, destinofondo, observacionlicitud, tipoidentipersonatran, identipersonatran, nombrepersonatran, motivotransferencia, motivotransotros);
        }

    }

    private parametrosGeneraReporteCoreLicitud(cpersona: number, numerolicitud: string, valorefectivo: string, valorcheque: string, tipotransaccion: number,
        origenfondo: string, destinofondo: string, observacionlicitud: string, tipoidentipersonatran?: string,
        identipersonatran?: string, nombrepersonatran?: string, motivotransferencia?: number, motivotransotros?: string): void {

        if (!this.grabadolicitudFondos) {
            this.rqMantenimiento.licitudfondos = true;
        } else {
            this.rqMantenimiento.licitudfondos = false;
        }
        this.rqMantenimiento.cpersona = cpersona;
        this.rqMantenimiento.coperacion = numerolicitud;
        this.rqMantenimiento.valorcheque = valorcheque;
        this.rqMantenimiento.valorefectivo = valorefectivo;
        this.rqMantenimiento.tipotransaccion = tipotransaccion;
        this.rqMantenimiento.tipoidentipersonatran = tipoidentipersonatran;
        this.rqMantenimiento.identipersonatran = identipersonatran;
        this.rqMantenimiento.nombrepersonatran = nombrepersonatran;
        this.rqMantenimiento.motivotransferencia = motivotransferencia;

        this.rqMantenimiento.motivotransotros = motivotransotros;
        this.rqMantenimiento.origen = origenfondo;
        this.rqMantenimiento.destino = destinofondo;
        this.rqMantenimiento.observacionlicitud = observacionlicitud;
        this.rqMantenimiento.mismoduenio = true;

        return this.rqMantenimiento;
    }

    agregarReporte(nombrereportejasper: string, parametrosreporte: any = null): void {
        if (this.mcampos.parametros.reportes == null) {
            this.mcampos.parametros.reportes = [];
        }
        if (parametrosreporte == null) {
            parametrosreporte = {};
        }

        parametrosreporte.nombrereportejasper = nombrereportejasper;

        const itemreporte = {};
        itemreporte[nombrereportejasper] = parametrosreporte;
        this.mcampos.parametros.reportes.push(itemreporte);
    }


    //metodos cuando no se requiere subir al gestor
    generarjasperreport() {
        if (!this.estaVacio(this.reg)) {
            this.componenteprincipal.componentehijo[this.metododescargar](this.reg);
        } else {
            this.componenteprincipal.componentehijo[this.metododescargar]();
        }
    }


    generaReporteCoreEspecie(csucursal, cagencia, ctipoespecie, coperacionespecie): void {
        this.generarespecie = true;
        this.rqMantenimiento.csucursalespecie = csucursal;
        this.rqMantenimiento.cagenciaespecie = cagencia;
        this.rqMantenimiento.ctipoespecie = ctipoespecie;
        this.rqMantenimiento.coperacionespecie = coperacionespecie;
        this.rqMantenimiento.numespecie = null;
        this.mostrarDialogoEspecie = true;
    }

    ejecutaGeneraReporteCoreEspecie() {
        const msgs = [];
        this.appService.dtoServicios.mostrarMensaje(this.tabid, true, msgs);
        this.ejecutarFirma(this.rqMantenimiento);
    }


    ejecutarMantenimiento() {
        this.mostrarDialogoVisor = false;
        const fileExtension = this.tooltipdoc.split('.').pop();
        this.subirDocumento(fileExtension);
    }

    cancelar() {
        this.tooltipdoc = "";
        this.mostrarFooter = false;
        this.mostrarDialogoVisor = false;
        this.fileUploadClear();
    }

    fileUploadClear() {
        if (this.fileUpload) {
            this.fileUpload.clear();
        }
    }

    llenarArchivoPdfComprimido(evento) {

        if (!evento.secomprimio) {
            //Logica para realizar la validacion del maximo tamanio del archivo
            const maxSizeFile = environment.maxSizeFilePDF * 1024 * 1024;
            if (evento.file.size > maxSizeFile) {
                if (!this.estaVacio(evento.mensajeError)) {
                    this.mostrarMensajeError(evento.mensajeError + ' PARA PROCEDER, ASEGÚRESE DE QUE EL TAMAÑO DEL ARCHIVO SEA MENOR O IGUAL A ' + environment.maxSizeFilePDF + 'MB');
                } else {
                    this.mostrarMensajeError('EL ARCHIVO DEBE SER MENOR A ' + environment.maxSizeFilePDF + 'MB');
                }
                this.fileUploadClear();
                return;
            } else {
                if (!this.estaVacio(evento.mensajeError)) {
                    this.mostrarMensajeError(evento.mensajeError);
                }
            }

        }

        this.archivoFile = evento.file;

        const fReaderBase64 = new FileReader();
        fReaderBase64.addEventListener('loadend', (eventend) => {
            const result = (eventend.target as FileReader).result as string;
            this.pdfSrc = null;
            setTimeout(() => {
                this.pdfSrc = this.base64ToArrayBuffer(result.split('base64,')[1]);
                this.mostrarFooter = true;
                this.mostrarDialogoVisor = true;
            }, 10);
        });
        fReaderBase64.readAsDataURL(evento.file);
    }


    initparametros() {
        this.labelReporte = !this.estaVacio(this.parametros.label) ? this.parametros.label : this.labelReporte;
        this.tareaid = !this.estaVacio(this.parametros.tareaid) ? this.parametros.tareaid : this.tareaid;
        this.ctarea = !this.estaVacio(this.parametros.ctarea) ? this.parametros.ctarea : this.ctarea;
        this.cdocumentotarea = !this.estaVacio(this.parametros.cdocumentotarea) ? this.parametros.cdocumentotarea : this.cdocumentotarea;
        this.metododescargar = !this.estaVacio(this.parametros.metododescargar) ? this.parametros.metododescargar : this.metododescargar;
        this.metododescargarJasper = !this.estaVacio(this.parametros.metododescargarJasper) ? this.parametros.metododescargarJasper : this.metododescargarJasper;
        this.validacionAdional = !this.estaVacio(this.parametros.validacionAdional) ? this.parametros.validacionAdional : this.validacionAdional;
        this.firma = !this.estaVacio(this.parametros.firma) ? this.parametros.firma : this.firma;
        this.cpersona = !this.estaVacio(this.parametros.cpersona) ? this.parametros.cpersona : this.cpersona;
        this.coperacion = !this.estaVacio(this.parametros.coperacion) ? this.parametros.coperacion : this.coperacion;
        this.escartera = !this.estaVacio(this.parametros.escartera) ? this.parametros.escartera : this.escartera;
        this.esplazo = !this.estaVacio(this.parametros.esplazo) ? this.parametros.esplazo : this.esplazo;
        this.estarjeta = !this.estaVacio(this.parametros.estarjeta) ? this.parametros.estarjeta : this.estarjeta;
        this.reemision = !this.estaVacio(this.parametros.reemision) ? this.parametros.reemision : this.reemision;
        this.readOnlyDoc = !this.estaVacio(this.parametros.readonly) ? this.parametros.readonly : this.readOnlyDoc;
        this.uploadOnlyDoc = !this.estaVacio(this.parametros.uploadonly) ? this.parametros.uploadonly : this.uploadOnlyDoc;
        this.esdigital = !this.estaVacio(this.parametros.esdigital) ? this.parametros.esdigital : this.esdigital;
        this.mensaje = !this.estaVacio(this.parametros.mensaje) ? this.parametros.mensaje : this.mensaje;
    }

    /**
   *Metodo que permite comprobar si existe el archivo
   */
    comprobarArchivo(): boolean {
        return this.presentarBotonVisor(this.lregistros[0]);
    }
}

export interface ParametrosConfig {
    label?: string;                      // Etiqueta para el reporte
    tareaid?: number;                    // ID de la tarea
    ctarea?: number;                     // Identificador de la tarea
    cdocumentotarea?: any;               // Documento asociado a la tarea parametrizacion en las tablas documento param
    metododescargar?: string;            // Método especifico para descargar el documento firmado
    metododescargarJasper?: string;      // Método específico para descargar el documento jasper normal
    validacionAdional?: boolean;         // Validación adicional para subir el documento al gestor
    firma?: boolean;                     // Indica si se requiere firmado
    cpersona?: number;                   // Codigo de la persona
    coperacion?: string;                 // Codigo de la operacion
    escartera?: boolean;                 // Indica si el documento pertenece a cartera
    esplazo?: boolean                    // Indica si el documento pertenece a plazo
    estarjeta?: boolean                  // Indica si el documento pertenece a cartera
    reemision?: boolean;                 // Permite actualizar el documento en el gestor
    readonly?: boolean;                  // Permite solo visualizacion de documento
    uploadonly?: boolean;                // Permite solo subir archivos de forma manual
    esdigital?: boolean;                 // Permite solo mostrar las opcion de subir archivo
    mensaje?: string;                    // Mensaje en caso de no existir el documento
}
