import { Component, OnInit, AfterViewInit, ViewChild, EventEmitter, Input, Output, inject, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { environment } from 'src/environments/environment';
import { v4 as uuidv4 } from 'uuid';
import { NgxSpinnerService } from "ngx-spinner";
import { filter, Subject, takeUntil } from 'rxjs';
import { CompresionPdfService } from '@cima/util/servicios/compresionpdfsocket/compresionpdf.service';

@Component({
    selector: 'app-docs-extraer-pag',
    templateUrl: 'docsExtraerPaginas.html',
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
export class DocsExtraerPaginasComponent extends BaseComponent implements OnInit, AfterViewInit, OnDestroy {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @Input()
    componenteprincipal: BaseComponent = null;

    @Input()
    cdocumentoGeneral: Number = null;

    @Input()
    cdocumentoDestino: Number = null;

    @Input()
    nombreDocDestino: string = "";

    @Input()
    cmodulodocs: Number = null;

    @Input()
    isDisabled: boolean = false;

    @Input()
    mostrardoc: boolean = false;

    //METODO QUE PERMITE OBTENER EL COCUMENTO DE DONDE SE REQUIERE OBTENER LAS PAGINAS
    @Output() documentoextraido = new EventEmitter();

    @Output() extraerDocumento = new EventEmitter();

    public mostrarDialogoVisor = false;

    public pdfSrc: any = null;

    public page = 1;

    public rotacion = 0;

    public totalPages = 0;

    public archivoGeneralbytes: string;

    public archivoGeneralNombre: string;

    public paginasPdf: string;

    public mostrarFormularioPag: boolean = false;

    public archivoExtraido: string = null;

    public archivoFile: File;

    public nombredoc: string = "";

    private documentoExtraido: any = {};

    private docaceptado: boolean = false;

    //Variable que controla el tamaño de los chunks
    chunkSize = 3 * 1024 * 1024; // 3 MB

    private unsubscribe$ = new Subject<void>();
    private task: string;

    constructor(router: Router, appService: AppService, private spinner: NgxSpinnerService, private readonly compresionPdfService: CompresionPdfService) {
        super(router, appService, 'ABSTRACT', 'DOCUMENTPARAM', true, false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
    }

    consultar() {
    }

    //SE EJECUTA AL FINALIZAR LA CONSULTA DEL COMPONENTE
    public postQuery(resp: any) {
    }

    public inicio() {
        this.rotacion = 0;
    }

    public nextRotate() {
        this.rotacion = this.rotacion + 90;
        if (this.rotacion === 360) {
            this.rotacion = 0;
        }
    }

    public previousRotate() {
        if (this.rotacion === -360) {
            this.rotacion = 0;
        }
        this.rotacion = this.rotacion - 90;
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

    async asyncBase64ToArrayBuffer(base64: string): Promise<ArrayBuffer> {
        // Lógica de conversión aquí
        const binaryString = window.atob(base64); // Convierte base64 a string binario
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
            bytes[i] = binaryString.charCodeAt(i);
        }
        return bytes.buffer;
    }


    afterLoadComplete(pdf: any) {
        this.totalPages = pdf.numPages;
    }

    public visualizarDocumento() {
        this.pdfSrc = null;
        if (this.archivoExtraido != null) {
            setTimeout(() => {
                if (!this.estaVacio(this.archivoExtraido)) {
                    this.pdfSrc = this.base64ToArrayBuffer(this.archivoExtraido);
                    this.mostrarFormularioPag = false;
                    this.mostrarDialog()
                }
            }, 10);
        }
    }

    ejecutarMantenimiento() {
        this.documentoExtraido = {};
        this.reinicarvariables();
        this.mostrarFormularioPag = false;
        this.mostrarDialogoVisor = false;

        if (this.estaVacio(this.paginasPdf)) return;
        this.docaceptado = false;
        this.rqMantenimiento.CODMODULOORIGEN = this.mod;
        this.rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
        this.rqMantenimiento.cmodulo = '36';
        this.rqMantenimiento.ctransaccion = '80';

        //AGREGAMOS LOS MDATOS
        this.mcampos.paginasPdf = this.paginasPdf;
        this.rqMantenimiento.mdatos = this.mcampos;

        this.appService.dtoServicios.ejecutarRestMantenimientoFile(this.archivoFile, this.rqMantenimiento, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe({
                next: async (resp) => {
                    if (resp.cod === 'OK') {
                        let archivoExtraido = resp.pdfextraido;
                        this.paginasPdf = null;
                        //MUESTRA AL USUARIO EL ARCHIVO CON LAS PAGINAS SEPARADAS
                        this.pdfSrc = null;
                        this.pdfSrc = await this.asyncBase64ToArrayBuffer(archivoExtraido);
                        setTimeout(() => {
                            this.archivoExtraido = JSON.parse(JSON.stringify(resp.pdfextraido));
                            this.nombredoc = this.nombreDocDestino + "_" + this.archivoGeneralNombre;

                            this.documentoExtraido = {
                                cdocumentoGeneral: this.cdocumentoGeneral,
                                cdocumentoDestino: this.cdocumentoDestino,
                                archivoBytes: this.archivoExtraido,
                                nombreDocDestino: this.nombredoc
                            }
                            this.mostrarDialog();
                        }, 100);
                    } else {
                        this.paginasPdf = null;
                        if (resp.msgusu != undefined) {
                            this.appService.dtoServicios.manejoError(this.tabid, resp.msgusu);
                        }
                    }
                },
                error: (error) => {
                    this.paginasPdf = null;
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                }
            });
    }

    reinicarvariables() {
        this.page = 1;
        this.rotacion = 0;
        this.totalPages = 0;
    }

    mostrarDocumentoGeneral() {
        this.pdfSrc = null;
        setTimeout(() => {
            this.pdfSrc = this.base64ToArrayBuffer(this.archivoGeneralbytes);
            this.mostrarDialog()
        }, 10);
    }

    mostrarDialog() {
        this.mostrarDialogoVisor = true;
    }

    extraerpdf() {
        this.mostrarFormularioPag = true;
        this.extraerDocumento.emit({ cdocumentoGeneral: this.cdocumentoGeneral, cdocumentoDestino: this.cdocumentoDestino });
    }

    onCancelar() {
        this.limpiarMensajes();
        this.reinicarvariables();
        this.documentoExtraido = {};
        this.mostrarDialogoVisor = false;

        if (!this.docaceptado) {
            this.archivoExtraido = null
        }
    }


    onConfirmar() {
        this.limpiarMensajes();
        if (this.estaVacio(this.documentoExtraido)) {
            this.mostrarMensajeInfo('EL DOCUMENTO NO SE CARGÓ CORRECTAMENTE, VUELVA A INTENTARLO.');
            return;
        }

        this.reinicarvariables();
        this.documentoextraido.emit(this.documentoExtraido);
        this.mostrarDialogoVisor = false;
        this.docaceptado = true;
    }

    validarProcesoDeExtraccionPdfEnPaginas() {

        const estaConectado = this.compresionPdfService.validarConexion();

        if (!estaConectado) {
            this.mostrarMensajeInfo('SIN CONEXIÓN AL SERVIDOR DE COMPRESIÓN PDF, INTENTANDO ENVIAR PDF AL CORE.');
            this.ejecutarMantenimiento();
        } else {
            this.subirPdfenPedazosParaExtraerPaginas();
        }
    }


    subirPdfenPedazosParaExtraerPaginas() {
        this.documentoExtraido = {};
        this.reinicarvariables();
        this.mostrarFormularioPag = false;
        this.mostrarDialogoVisor = false;

        if (this.estaVacio(this.paginasPdf)) return;
        this.docaceptado = false;

        const fileSize = this.archivoFile.size;
        const name = this.archivoFile.name;
        const totalChunks = Math.ceil(fileSize / this.chunkSize);
        this.task = uuidv4();  // Generar un UUID único para este archivo

        // Convertimos el array de chunks en un observable para procesar cada uno secuencialmente
        this.spinner.show();

        this.unsubscribe$ = new Subject<void>();
        this.subscribeToStatus();

        for (let chunkIndex = 0; chunkIndex < totalChunks; chunkIndex++) {
            const start = chunkIndex * this.chunkSize;
            const end = Math.min(start + this.chunkSize, fileSize);
            const chunk = this.archivoFile.slice(start, end);

            const reader = new FileReader();
            reader.onload = () => {
                const base64Chunk = (reader.result as string).split(',')[1]; // Quitar el prefijo de data URI

                // Enviar el chunk usando WebSocket
                this.compresionPdfService.enviar(
                    JSON.stringify({
                        type: 'extractPdf',
                        task: this.task,
                        request: {
                            base64PDF: base64Chunk,
                            name,
                            chunk: chunkIndex,
                            chunks: totalChunks,
                            task: this.task,
                            paginasPdf: this.paginasPdf
                        }
                    })
                );
            };
            reader.readAsDataURL(chunk);
        }
    }

    private subscribeToStatus(): void {
        console.log("Suscribiendo...");
        this.compresionPdfService.verificarFlujoSocket()
            .pipe(takeUntil(this.unsubscribe$))
            .pipe(
                filter((message: any) => {
                    if (!message) {
                        console.warn("Mensaje vacío o sin datos recibidos.");
                        return false;
                    }
                    // Filtra solo si el 'task' coincide y existe
                    return message.task === this.task || (message.cod === 'NOK' && !message.task) || (message.cod === 'CLOSE' && !message.task);
                })
            )
            .subscribe(async (message: any) => {
                if (message.cod === 'NOK' || message.cod === 'CLOSE') {
                    this.paginasPdf = null;
                    this.spinner.hide();
                    this.mostrarMensajeError(message.message);

                    // Emite un valor para cancelar la suscripción
                    this.unsubscribe$.next();
                }

                if (message.cod === 'OK' && message.pdfBase64) {
                    this.spinner.hide();

                    let archivoExtraido = JSON.parse(JSON.stringify(message.pdfBase64))

                    this.paginasPdf = null;
                    //MUESTRA AL USUARIO EL ARCHIVO CON LAS PAGINAS SEPARADAS
                    this.pdfSrc = null;
                    this.pdfSrc = await this.asyncBase64ToArrayBuffer(archivoExtraido);

                    setTimeout(() => {
                        //Antes de mostrar el documento, vemos si sibrepasa los 10 MB que tiene el baklend como restrinccion despues de la extraccion de paginas
                        const fileSizeInMegabytes = this.pdfSrc.byteLength / (1024 * 1024);
                        if (fileSizeInMegabytes > environment.maxSizeFileFlujoExtraerPDF) {
                            this.pdfSrc = null;
                            this.mostrarMensajeError(`EL ARCHIVO SUPERA LOS ${environment.maxSizeFileFlujoExtraerPDF} MB PERMITIDOS PARA LA EXTRACCIÓN DE PÁGINAS.`);
                            return;
                        } else {
                            setTimeout(() => {
                                this.archivoExtraido = JSON.parse(JSON.stringify(message.pdfBase64));
                                this.nombredoc = this.nombreDocDestino + "_" + this.archivoGeneralNombre;

                                this.documentoExtraido = {
                                    cdocumentoGeneral: this.cdocumentoGeneral,
                                    cdocumentoDestino: this.cdocumentoDestino,
                                    archivoBytes: this.archivoExtraido,
                                    nombreDocDestino: this.nombredoc
                                }
                                this.mostrarDialog();
                            }, 100);
                        }
                    }, 50);

                    // Emite un valor para cancelar la suscripción
                    this.unsubscribe$.next();
                }
            });
    }


    // Método de limpieza al destruir el componente
    ngOnDestroy(): void {
        this.unsubscribeFromStatus();
    }

    // Método para desuscribirse
    private unsubscribeFromStatus(): void {
        // Emite para completar las suscripciones al destruir el componente
        this.unsubscribe$.next();
        this.unsubscribe$.complete();
    }

}
