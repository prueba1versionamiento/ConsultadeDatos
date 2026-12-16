import { Component, OnInit, AfterViewInit, ViewChild, EventEmitter, Input, Output } from '@angular/core';
import { Router } from '@angular/router';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { DocumentoAlfresco } from '../../documentoAlfresco';
import { environment } from 'src/environments/environment';
import { NgxImageCompressService } from 'ngx-image-compress';
import { CompresionPdfComponent } from '@cima/util/componentes/compresionpdf/componenetes/compresionpdf.component';
import { FileUpload } from 'primeng/fileupload';

@Component({
    selector: 'app-docs-compresion-pdf',
    templateUrl: 'docsCompresionPdf.html',
    standalone: false
})
export class DocsCompresionPdfComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild(FileUpload) fileUpload: FileUpload;
    @ViewChild(CompresionPdfComponent, { static: false }) compresionPdf: CompresionPdfComponent;

    @Input() item: any = null;
    @Input() componenteprincipal: BaseComponent = null;
    @Input() aliasprincipal: string = null;
    @Input() valoridrelacionado: string = null;
    @Input() lAlfrescoDocuments: DocumentoAlfresco[] = [];
    @Input() mostrarOcultarBotonPorLista = false;
    @Input() mostrarSubir = false;
    @Input() mostrarDescargar = false;
    @Input() mostrarVer = false;
    @Input() generarReporte = false;
    @Input() labelReporte = "";
    @Input() disabledButtonPDF = false;
    @Input() mostrarConfirmacion = true;

    //Varible para controlar el porcentaje de compresion para los formatos pdf
    @Input() porcentajeCompresion: string = null;

    @Output() genReporte = new EventEmitter();
    @Output() ejecutaMantenimientoDocumento = new EventEmitter();
    @Output() ejecutaPostCommitDocumento = new EventEmitter();

    public mostrarDialogoVisor = false;
    public validarequeridos = true;
    public pdfSrc: any;
    public page = 1;
    public rotacion = 0;
    public ejecutaMantenimientoDocumentos = true;
    public mostrarFormularioDialog = false;
    public docaceptado = false;
    public archivoFile: File;
    public formatoFile = null;

    constructor(
        router: Router,
        appService: AppService,
        private imageCompress: NgxImageCompressService
    ) {
        super(router, appService, 'ABSTRACT', 'SUBIRARCHIVO', true, false);
    }

    ngOnInit() {
        this.componentehijo = this;  // Establece el componente hijo
    }

    ngAfterViewInit() { }

    /** Selecciona un registro desde la base de datos. */
    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    // Métodos de consulta vacíos (pueden ser eliminados o implementados según el caso)
    consultar() { }
    consultarDocumentos() { }

    /** Valida filtros para la consulta */
    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    /** Se llama automáticamente después de una consulta. */
    public postQuery(resp: any) { }

    /**
     * Metodo que carga un archivo en memoria y lo convierte a base64
     * @param event Evento de carga de archivo
     * @param tdocreg Registro de tipo de documento
     *
     * */
    async listenerUpload(event, tdocreg) {
        //Si no cumple aguna regla de carga de archivo se cancela la operacion
        if (event?.currentFiles?.length === 0) return;

        const file = event.files[0];

        tdocreg.mdatos.nombrearchivo = file.name;

        let doc: DocumentoAlfresco = this.buscarDocumentoAlfresco(tdocreg);

        if (doc == null && (!this.estaVacio(tdocreg.xpathdocumento) || !this.estaVacio(tdocreg.carchivo))) {
            doc = new DocumentoAlfresco(file.name, this.appService.dtoServicios.mradicacion.cusuario);
            doc.xPathLocation = tdocreg.xpathdocumento;
            doc.cdocumento = tdocreg.pk;
            doc.csecuenciaparam = tdocreg.csecuenciaparam;
            doc.idrelacionado = tdocreg.idrelacionado;
            this.lAlfrescoDocuments.push(doc);
        }
        if (doc == null) {
            doc = new DocumentoAlfresco(file.name, this.appService.dtoServicios.mradicacion.cusuario);
            doc.esnuevo = true;
            doc.cdocumento = tdocreg.pk;
            doc.csecuenciaparam = tdocreg.csecuenciaparam;
            doc.idrelacionado = tdocreg.idrelacionado;
            this.lAlfrescoDocuments.push(doc);
        }

        if (tdocreg.esnuevo == null || !tdocreg.esnuevo) {
            tdocreg.actualizar = true;
        }

        doc.nombre = file.name;
        this.nombreArchivoGeneral = file.name;
        doc.addCampo('fileextension', file.name.slice(file.name.lastIndexOf('.') + 1));
        this.formatoFile = this.detectFileType(file);

        const compressedFile = await this.procesamientoArchivo(file, null);

        //Si esta vacio significa que se esta procesando un archivo PDF, por ende en la emision del componente estara el pdf
        if (!compressedFile) return;

        this.archivoFile = compressedFile;
        this.convertirArchivoABase64(compressedFile, (base64) => {
            this.pdfSrc = base64;
            doc.actualizadatos = true;
            this.mostrarMensajeSuccess('DOCUMENTO PRECARGADO');
            setTimeout(() => {
                this.mostrarDialogoVisor = true;
                if (this.mostrarConfirmacion) {
                    this.mostrarFormularioDialog = true;
                } else {
                    doc.archivobytes = base64.split('base64,')[1];
                }

            }, 10);

        });
    }

    /** Reinicia la rotación del documento. */
    public inicio() {
        this.rotacion = 0;
    }

    /** Rota el documento a la derecha en 90 grados. */
    public next() {
        this.rotacion = (this.rotacion + 90) % 360;
    }

    /** Rota el documento a la izquierda en 90 grados. */
    public previous() {
        this.rotacion = (this.rotacion - 90) % 360;
    }

    /** Convierte una cadena base64 a ArrayBuffer. */
    public base64ToArrayBuffer(base64) {
        const binary_string = window.atob(base64);
        const len = binary_string.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
            bytes[i] = binary_string.charCodeAt(i);
        }
        return bytes.buffer;
    }

    /**
     * Visualiza un documento PDF si está disponible.
     * @param tdocreg Información del documento.
     */
    public visualizarDocumento(tdocreg: any) {
        this.mostrarFormularioDialog = false;
        const doc = this.buscarDocumentoAlfresco(tdocreg);

        let pathDoc = null;
        if (!this.estaVacio(tdocreg.xpaths3)) {
            pathDoc = tdocreg.xpaths3;
        } else if (!this.estaVacio(tdocreg.xpathdocumento)) {
            pathDoc = tdocreg.xpathdocumento
        }

        if (this.estaVacio(pathDoc) && (this.estaVacio(tdocreg.carchivo) || !this.estaVacio(doc))) {
            if (doc != null && doc.nombre.lastIndexOf('.pdf') < 0) {
                this.mostrarMensajeWarn('SOLO SE PUEDE VISUALIZAR ARCHIVOS PDF O CONVERTIDOS');
                return;
            }

            let respuestaArchivoBytes = doc?.archivobytes;
            if (!this.mostrarConfirmacion && respuestaArchivoBytes) {
                respuestaArchivoBytes = 'data:application/pdf;base64,' + respuestaArchivoBytes;
            }
            if (respuestaArchivoBytes || this.pdfSrc) {
                this.pdfSrc = respuestaArchivoBytes || this.pdfSrc;
                this.mostrarDialogoVisor = true;
                return;
            }
            this.mostrarMensajeError('DOCUMENTO NO SUBIDO');
            return;
        }
        this.downloadDocumentByXPathLocation(tdocreg, doc, true);
    }

    /**
    * Descarga un documento si está disponible.
    * @param tdocreg Información del documento.
    */
    public descargarDocumento(tdocreg: any) {
        this.mostrarFormularioDialog = false;
        const doc = this.buscarDocumentoAlfresco(tdocreg);

        const respuestaArchivoBytes = doc?.archivobytes;
        if (respuestaArchivoBytes) {
            const tranformado = this.limpiarBase64(respuestaArchivoBytes);
            this.descargarBytes(tranformado, null, doc.nombre);
        } else {
            this.downloadDocumentByXPathLocation(tdocreg, doc, false);
        }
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

        let pathDoc = null;
        if (!this.estaVacio(tdocreg.xpaths3)) {
            pathDoc = tdocreg.xpaths3;
        } else if (!this.estaVacio(tdocreg.xpathdocumento)) {
            pathDoc = tdocreg.xpathdocumento
        }

        rqConsulta.xPathLocation = pathDoc;
        rqConsulta.cdocumento = tdocreg.pk;

        if (doc == null) {
            rqConsulta.descargadocalfresco = true;
        }
        if (esvisor) {
            rqConsulta.convertir = true;
        }

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe({
                next: (resp: any) => {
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
                            this.lAlfrescoDocuments.push(doc);
                        }
                    }

                    if (resp.documentodescargado != null) {
                        if (esvisor) {
                            if ((doc != null && doc.nombre.lastIndexOf('.pdf') >= 0) || resp.convertido) {
                                this.formatoFile = 'pdf';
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
                    const originalLength = this.lAlfrescoDocuments.length;
                    if (this.lAlfrescoDocuments.length >= originalLength) {
                        this.lAlfrescoDocuments.pop();
                    }
                },
                error: (error: any) => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                }
            });
    }

    public presentarBotonVisor(tdocreg: any): boolean {
        const doc = this.buscarDocumentoAlfresco(tdocreg);

        let pathDoc = null;

        //VERIFICAMOS POR EL PATH
        if (!this.estaVacio(tdocreg.xpaths3)) {
            pathDoc = tdocreg.xpaths3;
        } else if (!this.estaVacio(tdocreg.xpathdocumento)) {
            pathDoc = tdocreg.xpathdocumento
        }

        if (pathDoc != null || tdocreg.carchivo != null || doc != null || (doc != null && doc.archivobytes != null) || (doc != null && this.pdfSrc != null)) {
            return true;
        }
        return false;
    }

    /** Busca un documento de Alfresco en la lista de documentos actuales. */
    public buscarDocumentoAlfresco(tdocreg: any): DocumentoAlfresco {
        return this.lAlfrescoDocuments.find(doc => doc.cdocumento === tdocreg.pk);
    }

    public crearReporte(): void {
        this.genReporte.emit();
    }

    /**
     * Metodo que procesa el archivo para comprimirlo si es necesario
     * @param file Archivo a procesar
     * @returns Promise<File> Archivo procesado
     */
    async procesamientoArchivo(file: File, indexReg: number): Promise<File> {
        const sizeLimitKB = environment.sizeLimitKB; //Limite de tamaño en KB
        if (file.type.startsWith('image/') && file.size > sizeLimitKB * 1024) {
            try {
                return await this.comprimirImagen(file);
            } catch (error) {
                console.error('Error compressing image:', error);
            }
        }

        //Realiza la compresion de los archivos PDF
        if (file.type === 'application/pdf') {
            this.compresionPdf.subirPdfenPedazosParaComprimirWS(file, indexReg - 1, this.porcentajeCompresion);
            return null;
        }

        return file;
    }

    /**
     * Metodo que comprime una imagen usando la libreria ngx-image-compress
     * @param file Archivo a comprimir
     * @returns Promise<File> Archivo comprimido
     */
    comprimirImagen(file: File): Promise<File> {

        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => {
                console.warn('Size in bytes was:', this.imageCompress.byteCount(reader.result as string));
                this.imageCompress.compressFile(reader.result as string, -1, environment.escalaImagen, environment.calidadImagen)
                    .then(
                        compressedImage => {
                            //console.warn('compressedImage: ', compressedImage);
                            const blob = this.dataURItoBlob(compressedImage);
                            const compressedFile = new File([blob], file.name, { type: file.type });
                            console.warn(
                                'Size in bytes is now:',
                                this.imageCompress.byteCount(compressedImage)
                            );
                            resolve(compressedFile);
                        },
                        error => reject(error)
                    );
            };
            reader.onerror = error => reject(error);
        });
    }

    /**
     * Metodo que convierte un dataURI a un Blob
     * @param dataURI DataURI a convertir
     * @returns Blob Blob generado
     * */
    dataURItoBlob(dataURI: string): Blob {
        const byteString = atob(dataURI.split(',')[1]);
        const mimeString = dataURI.split(',')[0].split(':')[1].split(';')[0];
        const ab = new ArrayBuffer(byteString.length);
        const ia = new Uint8Array(ab);
        for (let i = 0; i < byteString.length; i++) {
            ia[i] = byteString.charCodeAt(i);
        }
        return new Blob([ab], { type: mimeString });
    }


    /**
     * Metodo que convierte un archivo a base64
     * @param file Archivo a convertir
     * @param base64Data Funcion callback que recibe el archivo convertido a base64
     *
     */
    convertirArchivoABase64(file: File, callback: (base64Data: string) => void): void {
        const fReaderBase64 = new FileReader();
        fReaderBase64.addEventListener('loadend', (eventend) => {
            const base64Data = (eventend.target as FileReader).result.toString();
            callback(base64Data);
        });
        fReaderBase64.readAsDataURL(file);
    }

    public mostrarOcultarBotonSubirParam(tdocreg: any): boolean {
        return this.presentarBotonVisor(tdocreg);
    }

    llenarArchivoPdfComprimido(evento) {
        const maxSizeFile = environment.maxSizeFilePDF * 1024 * 1024;
        if (!evento.secomprimio) {
            //Logica para realizar la validacion del maximo tamanio del archivo
            if (evento.file.size > maxSizeFile) {
                if (!this.estaVacio(evento.mensajeError)) {
                    this.mostrarMensajeError(evento.mensajeError + ' PARA PROCEDER, ASEGÚRESE DE QUE EL TAMAÑO DEL ARCHIVO SEA MENOR O IGUAL A ' + environment.maxSizeFilePDF + 'MB');
                } else {
                    this.mostrarMensajeError('EL ARCHIVO DEBE SER MENOR A ' + environment.maxSizeFilePDF + 'MB');
                }
                //Primero buscamos el registro en la lista de documentos
                this.buscarYEliminarDocumentoAlfresco(this.item);
                this.item.mdatos.pesoarchivo = null;
                this.item.mdatos.nombrearchivo = null;
                this.item.mdatos.pesocomprimido = null;
                this.pdfSrc = null;
                this.fileUpload.clear();
                return;
            } else {
                if (!this.estaVacio(evento.mensajeError)) {
                    this.mostrarMensajeError(evento.mensajeError);
                }
                if (!this.estaVacio(evento.mensajeWarm)) {
                    this.mostrarMensajeWarn(evento.mensajeWarm);
                }
                if (!this.estaVacio(evento.mensajeInfo)) {
                    this.mostrarMensajeInfo(evento.mensajeInfo);
                }
            }

        }

        if (evento.file.size > maxSizeFile) {
            this.mostrarMensajeError('EL ARCHIVO COMPRIMIDO DEBE SER MENOR A ' + environment.maxSizeFilePDF + 'MB');
            //Primero buscamos el registro en la lista de documentos
            this.buscarYEliminarDocumentoAlfresco(this.item);
            this.item.mdatos.pesoarchivo = null;
            this.item.mdatos.nombrearchivo = null;
            this.item.mdatos.pesocomprimido = null;
            this.pdfSrc = null;
            this.fileUpload.clear();
            return;
        }

        this.archivoFile = evento.file;
        let doc: DocumentoAlfresco = this.buscarDocumentoAlfresco(this.item);

        this.convertirArchivoABase64(evento.file, (base64) => {
            this.pdfSrc = base64;
            doc.actualizadatos = true;
            this.mostrarMensajeSuccess('DOCUMENTO PRECARGADO');
            setTimeout(() => {
                this.mostrarDialogoVisor = true;
                if (this.mostrarConfirmacion) {
                    this.mostrarFormularioDialog = true;
                } else {
                    //para procesos opcionales e independientes de la confirmacion
                    doc.archivobytes = base64.split('base64,')[1];
                }

            }, 500);
        });

    }

    public buscarYEliminarDocumentoAlfresco(tdocreg: any): boolean {
        const index = this.lAlfrescoDocuments.findIndex((doc: DocumentoAlfresco) => doc.cdocumento === tdocreg.pk);

        if (index !== -1) { // Si se encuentra el documento
            this.lAlfrescoDocuments.splice(index, 1); // Elimina el documento de la lista
            return true; // Indica que el documento fue encontrado y eliminado
        }

        return false; // Indica que no se encontró el documento
    }

    onConfirmar() {
        ///Se agrega llamada al metodo especial para el backend que acepta formDatas y documetnos uno por uno
        const encontroDocumento = this.lAlfrescoDocuments.findIndex((doc: DocumentoAlfresco) => doc.cdocumento === this.item.pk);

        if (encontroDocumento != -1) {
            this.ejecutaMantenimientoDocumento.emit();
        }

    }

    reiniciarvariables() {
        this.page = 1;
        this.rotacion = 0;
        this.mostrarDialogoVisor = false;
    }

    onCancelar() {

        this.reiniciarvariables();

        if (this.mostrarFormularioDialog && !this.docaceptado) {
            //Primero buscamos el registro en la lista de documentos
            const seEncontroDocumento = this.buscarYEliminarDocumentoAlfresco(this.item);

            if (seEncontroDocumento) {
                this.item.mdatos.pesoarchivo = null;
                this.item.mdatos.nombrearchivo = null;
                this.item.mdatos.pesocomprimido = null;
                this.mostrarFormularioDialog = false;
                this.docaceptado = false;
                this.fileUpload.clear();
                this.pdfSrc = null;
                this.mostrarMensajeSuccess('ELIMINANDO DOCUMENTO PRECARGADO');
            }

        }
    }


    /**
     * Metodo que ejecuta el mantenimiento de los documentos uno por uno
     * @param doc: DocumentoAlfresco Documento a subir
     * @param index: number Indice del documento en la lista
     * */
    ejecutarMantenimiento(rqMantenimiento: any, mod: any, tran: any) {
        rqMantenimiento.CODMODULOORIGEN = mod;
        rqMantenimiento.CODTRANSACCIONORIGEN = tran;
        rqMantenimiento.cmodulo = '36';
        rqMantenimiento.ctransaccion = '82';

        this.componenteprincipal.registro.mdatos.nabstractbean = this.componenteprincipal.entityBean;
        rqMantenimiento[this.aliasprincipal + 'registrorelacionado'] = this.componenteprincipal.lregistros.length > 0 ? {
            ...this.componenteprincipal.registro, mdatos: this.componenteprincipal.entityBean === 'ABSTRACT' ? null : (this.appService.estaVacio(this.componenteprincipal.registro.mdatos) ? this.componenteprincipal.lregistros[0].mdatos : this.componenteprincipal.registro.mdatos)
        } : null;
        rqMantenimiento[this.aliasprincipal + 'lalfrescodocstouploadng'] = [this.buscarDocumentoAlfresco(this.item)];
        rqMantenimiento[this.aliasprincipal + 'DOCSALIASREGISTRO'] = this.componenteprincipal.alias;
        rqMantenimiento[this.aliasprincipal + 'valoridrelacionado'] = this.valoridrelacionado;
        rqMantenimiento['DOCSALIASTABLA'] = this.aliasprincipal;

        this.appService.dtoServicios.ejecutarRestMantenimientoFile(this.archivoFile, rqMantenimiento, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe({
                next: (resp) => {
                    this.docaceptado = true;
                    this.reiniciarvariables();
                    if (resp.cod === 'OK') {
                        this.mostrarMensajeSuccess('DOCUMENTO REGISTRADO CORRECTAMENTE');
                        console.log('Documento subido correctamente ', resp);
                        this.ejecutaPostCommitDocumento.emit(resp);
                    } else {
                        this.docaceptado = false;
                        this.reiniciarvariables();
                        if (resp.msgusu != undefined) {
                            this.appService.dtoServicios.manejoError(this.tabid, resp.msgusu);
                        }
                    }
                },
                error: (error) => {
                    this.docaceptado = false;
                    this.reiniciarvariables();
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                }
            });
    }

    /**
     * Metodo que detecta el tipo del archivo
     */
    detectFileType(file: File): 'pdf' | 'image' | 'unknown' {

        if (file.type.startsWith('image/')) {
            return 'image';
        } else if (file.type === 'application/pdf') {
            return 'pdf';
        } else {
            return 'unknown';
        }
    }

    /**
     * Metodo para eliminar el prefijo imagen para poder dercargar los archivos
     * @param base64 Base64 a limpiar
     */
    // Función para eliminar el prefijo 'data:' y extraer solo el contenido base64
    limpiarBase64(base64String: string): string {
        // Verifica si tiene el prefijo 'data:'
        const base64PrefixIndex = base64String.indexOf('base64,');
        if (base64PrefixIndex !== -1) {
            // Devuelve solo la parte después del prefijo 'base64,'
            return base64String.substring(base64PrefixIndex + 7);
        }
        // Si no tiene el prefijo, devuelve la cadena tal cual
        return base64String;
    }

}
