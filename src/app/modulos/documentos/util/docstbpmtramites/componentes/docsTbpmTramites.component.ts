import { Component, OnInit, AfterViewInit, ViewChild, EventEmitter, Input, Output } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { DocumentoAlfresco } from '../../documentoAlfresco';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { PdfViewerModule } from 'ng2-pdf-viewer';
import { FileUploadModule } from 'primeng/fileupload';
import { DataViewModule } from 'primeng/dataview';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { NgxExtendedPdfViewerModule } from 'ngx-extended-pdf-viewer';

@Component({
    selector: 'app-docs-tbpm-tramites',
    templateUrl: 'docsTbpmTramites.html',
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
    standalone: true,
    imports: [SharedModule, DataViewModule, FileUploadModule, PdfViewerModule, JasperModule, NgxExtendedPdfViewerModule],
})
export class DocsTbpmTramitesComponent extends BaseComponent implements OnInit, AfterViewInit {

    //METODO QUE CONTIENE PARAMETRIZACION COMPLETA DE DOCUMENTOS
    @Input()
    metododescargaprincipal = 'cargarparametrosdescarga';

    @Input()
    componenteprincipal: BaseComponent = null;

    @Input()
    mostrarDescargar = true;

    @Input()
    mostrarVer = true;

    public csolicitud: any = null;

    public coperacion: any = null;

    public lDocuments = [];

    public nombreArchivo = "";

    public bytesPdf: any;

    public docdigital: boolean = true;

    public crearreporte: boolean = true;

    public reemitirreporte: boolean = false;

    //ARCHIVOS FIRMADOS
    public pdfSrc: any;

    public page = 1;

    public totalPages = 0;

    public zoomLevel: number = 1;

    public documentoempty = "EL documento requiere remisión";

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TdocTipoRegistro', 'DOCUMENTOSREGISTROPARAM', true, false);
    }

    ngOnInit() {
        this.componentehijo = this;
    }

    ngAfterViewInit() {

    }

    consultar() {
        this.encerarConsulta();
        this.rqConsulta.CODMODULOORIGEN = this.componenteprincipal.mod;
        this.rqConsulta.CODTRANSACCIONORIGEN = this.componenteprincipal.tran;
        this.rqConsulta.cmodulo = '36';
        this.rqConsulta.ctransaccion = '30';
        this.rqConsulta.csolicitud = this.csolicitud;
        this.rqConsulta.CODIGOCONSULTA = 'CONSULTADOCSTRAMITE';
        super.consultar({ baseurl: environment.ZIMA_TRAMITES_API });
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    //retornar informacion del documento param ==> aqui hacer metodo para ejecutar la firma en el padre
    public crearReporte(reg: any): void {
        this.componenteprincipal.componentehijo[this.metododescargaprincipal](reg);
    }

    /**
     * Ejecuta el mantenimiento y generación de un reporte específico,
     * con los parámetros y configuración proporcionados.
     *
     * @param {any} parametrosreporte - Parametros del reporte.
     * @param {any} tdoctiporegistroselec -Tdoctiporegistro con los parametros principales.
     * @param {string} creporte - Codigo del reporte que se va a generar o mantener.
     * @param {any} rutas - Objeto con las rutas de archivos .
     * @param {boolean} digdocumentos - Indica si la solicitud u operacion debe o no digitalizar documentos
     * si el caso es true este debe ejecutar el guardado en el gestor aws3 y procesos de firmas.
     * si el caso es false solo realizara la impresion del reporte no se carga al gestor
     * 
     * @returns {void} - No devuelve valor. Ejecuta procesos internos de mantenimiento o generación del reporte.
     */
    ejecutarMantenimientoReporte(parametrosreporte: any = {}, tdoctiporegistroselec: any, creporte: string, rutas: any, digdocumentos: boolean = this.docdigital) {

        if (this.estaVacio(tdoctiporegistroselec.mdatos.cdocumentoparam)) {
            let mensaje = `CÓDIGO DE PARAMETRIZACIÓN NO DEFINIDO`
            return this.mostrarMensajeError(mensaje);
        }

        if (this.estaVacio(parametrosreporte.nombreArchivo)) {
            let mensaje = `NOMBRE DEL REPORTE REQUERIDO`
            return this.mostrarMensajeError(mensaje);
        }

        if (this.estaVacio(creporte)) {
            let mensaje = `NOMBRE DEL REPORTE REQUERIDO`
            return this.mostrarMensajeError(mensaje);
        }

        this.cargarParametrosGenericosReporte(parametrosreporte);

        this.nombreArchivo = parametrosreporte.nombreArchivo;

        //registro original
        this.rqMantenimiento.tdoctiporegistro = tdoctiporegistroselec;
        this.rqMantenimiento.rutas = rutas;

        this.rqMantenimiento.CODMODULOORIGEN = this.componenteprincipal.mod;
        this.rqMantenimiento.CODTRANSACCIONORIGEN = this.componenteprincipal.tran;

        this.rqMantenimiento.digdocumentos = digdocumentos;
        this.rqMantenimiento.cdocumentoparam = tdoctiporegistroselec.mdatos.cdocumentoparam;
        this.rqMantenimiento.creporte = creporte;
        this.rqMantenimiento.coperacion = this.coperacion;
        this.rqMantenimiento.csolicitud = this.csolicitud;
        this.rqMantenimiento.parametros = parametrosreporte;
        this.rqMantenimiento.cmodulo = '36';
        this.rqMantenimiento.ctransaccion = '30';

        this.appService.dtoServicios.ejecutarRestMantenimiento(this.rqMantenimiento, { tabindex: this.tabindex, baseurl: environment.ZIMA_TRAMITES_API })
            .subscribe({
                next: (resp) => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: true });
                    if (resp.cod === 'OK') {
                        if (this.docdigital) {
                            this.pdfSrc = this.base64ToArrayBuffer(resp.reportebyte);
                        } else {
                            this.bytesPdf = resp.reportebyte;
                        }
                        this.actualizarTdoctiporegistro(tdoctiporegistroselec, resp.REGISTRODOCUMENTO);
                    }
                },
                error: (error) => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                }
            });
    }

    cargarParametrosGenericosReporte(parametrosreporte: any = {}) {
        parametrosreporte.tituloreporte = this.appService.dtoServicios.mradicacion.ncompania;
    }


    actualizarTdoctiporegistro(registroOriginal: any, registroActualizado) {
        super.selectRegistro(registroOriginal);
        this.registro.pk = registroActualizado.pk;
        this.registro.carchivo = registroActualizado.carchivo;
        super.actualizar();
        this.mostrarDialogoGenerico = true;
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


    public visualizarDocumento(reg: any) {
        let tdocreg = (reg !== undefined && Array.isArray(reg)) ? reg[0] : reg;
        const doc = this.buscarDocumentoAlfresco(tdocreg);

        // if (doc != null && doc.nombre.lastIndexOf('.pdf') < 0) {
        //     this.mostrarMensajeWarn('SOLO SE PUEDE VISUALIZAR ARCHIVOS PDF O CONVERTIDOS');
        //     return;
        // }

        if (doc != null && doc.archivobytes != null) {
            this.pdfSrc = this.base64ToArrayBuffer(doc.archivobytes);
            this.mostrarDialogoGenerico = true;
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


    public downloadDocumentByXPathLocation(tdocreg: any, doc: DocumentoAlfresco, esvisor: boolean) {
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
                        doc.archivobytes = resp.documentodescargado;
                        this.lDocuments.push(doc);
                    }

                    if (resp.documentodescargado != null) {
                        if (esvisor) {
                            if ((doc != null && doc.nombre.lastIndexOf('.pdf') >= 0)) {
                                if (this.docdigital) {
                                    this.pdfSrc = this.base64ToArrayBuffer(resp.documentodescargado);
                                } else {
                                    this.bytesPdf = resp.documentodescargado;
                                }
                                this.mostrarDialogoGenerico = true;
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


    public base64ToArrayBuffer(base64) {
        const binary_string = window.atob(base64);
        const len = binary_string.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
            bytes[i] = binary_string.charCodeAt(i);
        }
        return bytes.buffer;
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

    next() {
        if (this.page < this.totalPages) {
            this.page++;
        }
    }

    previous() {
        if (this.page > 1) {
            this.page--;
        }
    }

    afterLoadComplete(pdf: any) {
        this.totalPages = pdf.numPages;
    }

    zoomIn() {
        this.zoomLevel += 0.1;
    }

    zoomOut() {
        if (this.zoomLevel > 0.2) {
            this.zoomLevel -= 0.1;
        }
    }
}