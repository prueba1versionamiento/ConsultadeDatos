import { Component, OnInit, AfterViewInit, ViewChild, EventEmitter, Input, Output } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { environment } from 'src/environments/environment';
import { FileUpload } from 'primeng/fileupload';
import { ConfirmationService } from 'primeng/api';
import { DocumentoAws } from '../../../documentoAws';
import { TipoRequisitoEnum } from '../enum/tiporequisito.enum';
import { CompresionPdfComponent } from '@cima/util/componentes/compresionpdf/componenetes/compresionpdf.component';

@Component({
    selector: 'app-subir-docs-requisito',
    templateUrl: 'subirdocsrequisito.html',
    styles: [`
    :host ::ng-deep .custom-button-icon .pi {
      font-size: 1.125rem;
    }

    .no-select {
        user-select: none;
        -webkit-user-select: none;
        -moz-user-select: none;
        -ms-user-select: none;
      }
    `],
    standalone: false
})
export class SubirDocsRequisitoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild(FileUpload) fileUpload: FileUpload;

    @ViewChild(CompresionPdfComponent, { static: false }) compresionPdf: CompresionPdfComponent;

    @Input()
    regRelacionado: any = null;

    @Input()

    cdocumentoGeneral: Number = null;

    @Input()
    cdocumentoDestino: Number = null;

    @Input()
    mostrarDescargar: boolean = true;

    @Input()
    mostrarVer: boolean = true;

    @Input()
    mostrarEliminar: boolean = true;

    @Input()
    subirarchivo: boolean = true;

    @Input()
    tbpmRequisitoItem: any;

    @Input()
    tramitetarea: any;

    @Input()
    isdialog: boolean = true;

    //PERMITE CONOCER SI ES UN REQUISITO TAREA O TRAMITE
    @Input()
    tbpmtarearequisito: boolean = false;

    @Input() porcentajeCompresion: string = null;

    @Input() mostrarmsg: boolean = false;;

    public ocultarpanel: boolean = true;

    public mostrarDialogoVisor = false;

    public pdfSrc: any = null;

    public page = 1;

    public rotacion = 0;

    public totalPages = 0;

    zoomLevel: number = 1;

    public mostrarFormularioDialog: boolean = false;

    private docaceptado: boolean = false;

    public doc: DocumentoAws = null;

    public mapdoc = new Map<string, DocumentoAws>();

    private esvisor: boolean = false;


    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'ABSTRACT', 'SUBIRARCHIVO', true, false);
    }

    ngOnInit() {
        this.componentehijo = this;
    }

    ngAfterViewInit() {
    }

    consultar() {
    }

    //SE EJECUTA AL FINALIZAR LA CONSULTA DEL COMPONENTE
    public postQuery(resp: any) {
    }

    previous() {
        if (this.page > 1) {
            this.page -= 1;
        }
    }

    next() {
        if (this.page < this.totalPages) {
            this.page += 1;
        }
    }

    onPageChange(event) {
        this.page = event;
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

    afterLoadComplete(pdf: any) {
        this.totalPages = pdf.numPages;
    }

    reinicarvariables() {
        this.page = 1;
        this.rotacion = 0;
        this.totalPages = 0;
    }

    mostrarDialog() {
        this.mostrarDialogoVisor = true;
    }

    onCancelar() {
        this.reinicarvariables();
        this.mostrarDialogoVisor = false;

        if (!this.docaceptado && !this.esvisor) {
            this.fileUpload.clear();
            this.doc = null;
        }
    }


    onConfirmar() {
        this.reinicarvariables();
        this.mostrarDialogoVisor = false;
        this.docaceptado = true;
        if (this.doc != null) {
            this.ejecutarMantenimientoDocumentoRequisito();
        }
    }

    async listenerUpload(event) {
        const file = event.files[0];
        const maxSize = 10 * 1024 * 1024; // 10 MB
        // Validar tamaño del archivo, SOLO para documetno diferentes a pdf
        const formatoFile = this.detectFileType(file);
        if (file.size > maxSize && formatoFile !== 'pdf') {
            this.mostrarMensajeError('EL TAMAÑO DEL ARCHIVO EXCEDE EL LÍMITE PERMITIDO DE 1 MB');
            this.reinicarvariables();
            this.restablecerFileUpload();
            return;
        }

        this.esvisor = false;

        if (this.doc == null) {
            this.doc = new DocumentoAws(file.name);
            const cdocumento = this.tbpmRequisitoItem.cdocumento;
            this.doc.cdocumento = cdocumento && cdocumento != 0 ? cdocumento : null;
        }

        this.doc.nombre = file.name;
        this.nombreArchivoGeneral = file.name;
        this.doc.fileextension = file.name.substr(file.name.lastIndexOf('.') + 1);

        const compressedFile = await this.procesamientoArchivo(file, null);

        //Si esta vacio significa que se esta procesando un archivo PDF, por ende en la emision del componente estara el pdf
        if (!compressedFile) return;

        const fReaderBase64 = new FileReader();
        fReaderBase64.addEventListener('loadend', (event) => {
            this.doc.archivobytes = (event.target.result as string).split('base64,')[1];
            this.doc.actualizadatos = true;

            setTimeout(() => {
                this.pdfSrc = this.base64ToArrayBuffer(this.doc.archivobytes);
                this.mostrarDialogoVisor = true;
                this.mostrarFormularioDialog = true;
            }, 10);

        });

        fReaderBase64.readAsDataURL(file);
    }

    public downloadDocumentByXPathLocation(esvisor: boolean, keymap?: any) {
        const rqConsulta: any = new Object();
        rqConsulta.CODMODULOORIGEN = this.mod;
        rqConsulta.CODTRANSACCIONORIGEN = this.tran;
        rqConsulta.cmodulo = '36';
        rqConsulta.ctransaccion = '50';
        rqConsulta.CODIGOCONSULTA = 'CONSULTADOCUMENTOS';
        rqConsulta.accion = 'downloadDocumentByXPathLocation';

        if (!this.estaVacio(this.tbpmRequisitoItem.mdatos.nxPathLocation)) {
            rqConsulta.xPathLocation = this.tbpmRequisitoItem.mdatos.nxPathLocation;
        } else {
            rqConsulta.xPathLocation = this.tbpmRequisitoItem.mdatos.xpaths3;
        }
        rqConsulta.cdocumento = this.tbpmRequisitoItem.cdocumento;

        if (this.doc == null) {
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
                    let docResp = resp.documentoalfresco;

                    if (docResp != null) {
                        this.doc = new DocumentoAws(docResp.nombre);
                        this.doc = Object.assign(this.doc, resp.documentoalfresco);
                        this.doc.cdocumento = this.tbpmRequisitoItem.cdocumento;
                        if (!this.isdialog) {
                            this.mapdoc.set(keymap, this.doc);
                        }
                    }

                    if (resp.documentodescargado != null) {
                        if (esvisor) {
                            if (this.doc.nombre.lastIndexOf('.pdf') >= 0 || resp.convertido) {
                                this.doc.archivobytes = resp.documentodescargado;
                                this.pdfSrc = this.base64ToArrayBuffer(resp.documentodescargado);
                                if (this.isdialog) {
                                    this.mostrarFormularioDialog = false;
                                    this.mostrarDialogoVisor = true;
                                }
                            } else {
                                if (this.doc.nombre.lastIndexOf('.pdf') < 0) {
                                    this.mostrarMensajeWarn('SOLO SE PUEDE VISUALIZAR ARCHIVOS PDF O CONVERTIDOS');
                                    return;
                                }
                            }
                        } else {
                            if (this.doc.nombre.lastIndexOf('.pdf') >= 0 || resp.convertido) {
                                this.doc.archivobytes = resp.documentodescargado;
                            }
                            this.descargarBytes(resp.documentodescargado, null, this.doc.nombre);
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


    //SUBIR DOCUMENTOS
    ejecutarMantenimientoDocumentoRequisito(eliminarDoc: boolean = false) {
        this.mostrarDialogoVisor = false;
        this.rqMantenimiento.CODMODULOORIGEN = this.mod;
        this.rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
        this.rqMantenimiento.cmodulo = '36';
        this.rqMantenimiento.ctransaccion = '83';

        if (this.regRelacionado == null) {
            return;
        }
        this.rqMantenimiento.tbpmrequisitopk = this.tbpmRequisitoItem.pk;
        this.rqMantenimiento.csolicitud = this.regRelacionado.pk;
        this.rqMantenimiento.idtramite = this.tramitetarea.idtramite;
        this.rqMantenimiento.idtarea = this.tramitetarea.idtarea;
        this.rqMantenimiento.manejadocumento = this.tbpmRequisitoItem.mdatos.manejadocumento;
        this.rqMantenimiento.eliminar = eliminarDoc;
        this.rqMantenimiento.tbpmtarearequisito = this.tbpmtarearequisito;
        this.rqMantenimiento.rutas = this.inicializarRutas(this.regRelacionado);

        if (!eliminarDoc) {
            this.rqMantenimiento.file = this.doc.archivobytes;
            this.rqMantenimiento.fileextension = this.doc.fileextension;
        } else {
            this.rqMantenimiento.file = null;
            this.rqMantenimiento.fileextension = null
        }

        this.appService.dtoServicios.ejecutarRestMantenimiento(this.rqMantenimiento, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe({
                next: (resp) => {
                    if (resp.cod === 'OK') {
                        //SE ACTUALIZA EL ARCHIVO
                        let tbpmrequisito = resp.TBPMREQUISITOS;
                        if (tbpmrequisito != null) {
                            if (eliminarDoc) {
                                this.tbpmRequisitoItem.cdocumento = tbpmrequisito.cdocumento;
                                this.tbpmRequisitoItem.cusuario = tbpmrequisito.cusuario;
                                this.tbpmRequisitoItem.freal = tbpmrequisito.freal;
                                this.tbpmRequisitoItem.verificado = tbpmrequisito.verificado;
                                this.tbpmRequisitoItem.comentario = tbpmrequisito.comentario;
                                this.tbpmRequisitoItem.documentoexistegestor = tbpmrequisito.documentoexistegestor;
                                this.tbpmRequisitoItem.subiogestordocumental = tbpmrequisito.subiogestordocumental;
                                this.tbpmRequisitoItem.mdatos.verificardoc = false;
                                this.tbpmRequisitoItem.mdatos.sesubioarchivo = false;
                                this.mostrarMensajeSuccess('DOCUMENTO ELIMINADO');
                            } else {
                                this.tbpmRequisitoItem.documentoexistegestor = tbpmrequisito.documentoexistegestor;
                                this.tbpmRequisitoItem.subiogestordocumental = tbpmrequisito.subiogestordocumental;
                                this.tbpmRequisitoItem.cdocumento = tbpmrequisito.cdocumento;
                                this.tbpmRequisitoItem.cusuario = tbpmrequisito.cusuario;
                                this.tbpmRequisitoItem.freal = tbpmrequisito.freal;
                                this.tbpmRequisitoItem.mdatos.verificardoc = false;
                                this.tbpmRequisitoItem.mdatos.sesubioarchivo = true;
                                this.mostrarMensajeSuccess('DOCUMENTO CARGADO');
                            }
                        }
                    } else {
                        if (resp.msgusu != undefined) {
                            this.fileUpload.clear();
                            this.appService.dtoServicios.manejoError(this.tabid, resp.msgusu);
                        }
                    }
                },
                error: (error) => {
                    this.fileUpload.clear();
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                }
            });
    }



    public visualizarDocumento() {
        this.esvisor = true;
        if (!this.estaVacio(this.doc)) {
            if (this.doc != null && this.doc.nombre.lastIndexOf('.pdf') < 0) {
                this.mostrarAlertError('SOLO SE PUEDE VISUALIZAR ARCHIVOS PDF O CONVERTIDOS');
                return;
            }
            if (this.doc != null && this.doc.archivobytes != null) {
                this.pdfSrc = this.base64ToArrayBuffer(this.doc.archivobytes);
                this.mostrarFormularioDialog = false;
                this.mostrarDialogoVisor = true;
                return;
            }
            this.mostrarAlertError('DOCUMENTO NO SUBIDO');
            return;
        }
        this.downloadDocumentByXPathLocation(true);
    }


    public descargarDocumento() {
        if (this.doc != null && this.doc.archivobytes != null) {
            this.descargarBytes(this.doc.archivobytes, null, this.doc.nombre);
            return;
        }
        this.downloadDocumentByXPathLocation(false);
    }



    public mostrarAlertError(msg: string) {
        this.appService.dtoServicios.manejoError(this.tabid, msg);
    }

    verificarSubeDocumento() {
        let mostrar: boolean = false;
        if (this.tbpmRequisitoItem) {
            mostrar = this.tbpmRequisitoItem.subedocumento ?? false;
            //mostrar = !this.tbpmTareaRequisito.documentoexistegestor ?? false; //configuracion original
        }
        return mostrar;
    }

    verificarCdocumento() {
        let mostrar: boolean = false;
        if (this.tbpmRequisitoItem) {
            let obj = this.tbpmRequisitoItem.cdocumento ?? null;
            mostrar = obj != null && obj != 0 ? true : false;
        }
        return mostrar;
    }

    restablecerFileUpload() {
        if (this.fileUpload) {
            this.nombreArchivoGeneral = null;
            this.fileUpload.clear();
        }
    }

    getTooltip() {
        let nombre = "";
        if (this.doc != null) {
            nombre = this.doc.nombre ?? "";
        }
        return nombre
    }

    eliminarRegistro() {
        this.confirmationService.confirm({
            message: '¿Está seguro de que desea eliminar el documento?',
            header: 'Confirmación',
            acceptLabel: 'Sí',
            rejectLabel: 'No',
            acceptIcon: 'pi pi-check',
            rejectIcon: 'pi pi-times',
            accept: () => {
                this.ejecutarMantenimientoDocumentoRequisito(true);
            }
        });
    }


    //AQUI SE DEBEN AGREGAR TODOS LOS CAMPOS QUE REQUIERAN LOS DOCUMENTOS
    inicializarRutas(reg: any) {
        let fecha = this.appService.dtoServicios.mradicacion.ftrabajo.toString()
        const anio = parseInt(fecha.substring(0, 4), 10);
        const mes = parseInt(fecha.substring(4, 6), 10);
        let cpersona = this.tbpmRequisitoItem.catalogodetalletiporelacion != TipoRequisitoEnum.PRINCIPAL ? this.tbpmRequisitoItem.cpersona : reg.mdatos.cpersona;

        return {
            identificacion: String(reg.mdatos.identificacion),
            solicitud: String(reg.pk),
            sucursal: String(this.appService.dtoServicios.mradicacion.csucursal),
            anio: String(anio),
            mes: String(mes),
            cpersona: String(cpersona)
        };
    }

    /**
     * Metodo que procesa el archivo para comprimirlo si es necesario
     * @param file Archivo a procesar
     * @returns Promise<File> Archivo procesado
     */
    async procesamientoArchivo(file: File, indexReg: number): Promise<File> {
        //Realiza la compresion de los archivos PDF
        if (file.type === 'application/pdf') {
            this.compresionPdf.subirPdfenPedazosParaComprimirWS(file, indexReg - 1, this.porcentajeCompresion);
            return null;
        }

        return file;
    }

    llenarArchivoPdfComprimido(evento) {
        const maxSizeFile = environment.maxSizeFileFlujoPDF * 1024 * 1024;
        if (!evento.secomprimio) {
            //Logica para realizar la validacion del maximo tamanio del archivo

            if (evento.file.size > maxSizeFile) {
                if (!this.estaVacio(evento.mensajeError)) {
                    this.mostrarMensajeError(evento.mensajeError + ', POR LO CUAL EL ARCHIVO DEBE SER MENOR A ' + environment.maxSizeFileFlujoPDF + 'MB');
                } else {
                    this.mostrarMensajeError('EL ARCHIVO DEBE SER MENOR A ' + environment.maxSizeFileFlujoPDF + 'MB');
                }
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

        //valisacion si comprimio y el archivo es mayor a maxSizeFilePDF entondes tambien lo debe rechaza
        if (evento.file.size > maxSizeFile) {
            this.mostrarMensajeError('EL ARCHIVO COMPRIMIDO DEBE SER MENOR A ' + environment.maxSizeFileFlujoPDF + 'MB');
            this.fileUpload.clear();
            return;
        }

        const fReaderBase64 = new FileReader();
        fReaderBase64.addEventListener('loadend', (event) => {
            this.doc.archivobytes = (event.target.result as string).split('base64,')[1];
            this.doc.actualizadatos = true;

            setTimeout(() => {
                this.pdfSrc = this.base64ToArrayBuffer(this.doc.archivobytes);
                this.mostrarDialogoVisor = true;
                this.mostrarFormularioDialog = true;
            }, 10);

        });

        fReaderBase64.readAsDataURL(evento.file);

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

    public cargarDocumento(cpersona: any) {
        this.esvisor = true;
        let keyMap = this.getclaveCompuesta(this.tbpmRequisitoItem.pk, cpersona);
        this.doc = this.mapdoc.get(keyMap);

        if (!this.estaVacio(this.doc)) {
            if (this.doc != null && this.doc.nombre.lastIndexOf('.pdf') < 0) {
                this.mostrarAlertError('SOLO SE PUEDE VISUALIZAR ARCHIVOS PDF O CONVERTIDOS');
                return;
            }
            if (this.doc != null && this.doc.archivobytes != null) {
                this.pdfSrc = this.base64ToArrayBuffer(this.doc.archivobytes);
                return;
            }
            this.mostrarAlertError('DOCUMENTO NO SUBIDO');
            return;
        } else {
            this.downloadDocumentByXPathLocation(true, keyMap);
        }
    }


    zoomIn() {
        this.zoomLevel += 0.1;
    }

    zoomOut() {
        if (this.zoomLevel > 0.2) {
            this.zoomLevel -= 0.1;
        }
    }

    getclaveCompuesta(key: any, personaDinamica: string): string {
        return `${key}-${personaDinamica || 0}`;
    }

    obtenerDocumento() {
        const rqConsulta: any = new Object();
        rqConsulta.CODMODULOORIGEN = this.mod;
        rqConsulta.CODTRANSACCIONORIGEN = this.tran;
        rqConsulta.cmodulo = '36';
        rqConsulta.ctransaccion = '105';
        rqConsulta.CODIGOCONSULTA = 'OBTENERDOCUMENTOS';
        rqConsulta.accion = 'downloadDocumentByXPathLocation';
        rqConsulta.idtbpmtarearequisito = this.cdocumentoDestino;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe({
                next: resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    const pdfConvertido = this.base64PuroToBlob(resp.documentodescargado, 'archivo.pdf');
                    this.listenerUpload({
                        files: [pdfConvertido]
                    });
                },
                error: error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                }
            });
    }

    base64PuroToBlob(base64: string, fileName: string): Blob {
        const byteCharacters = atob(base64);
        const u8arr = Uint8Array.from(byteCharacters, (c) => c.codePointAt(0));
        const blob = new Blob([u8arr], { type: 'application/pdf' });
        Object.defineProperty(blob, 'name', {
            value: fileName,
            writable: false
        });

        return blob;
    }
}
