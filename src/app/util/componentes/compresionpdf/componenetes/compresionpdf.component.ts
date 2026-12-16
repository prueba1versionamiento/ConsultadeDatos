import { HttpClient } from '@angular/common/http';
import { Component, EventEmitter, inject, OnDestroy, Output } from '@angular/core';
import { ConfigService } from '@cima/util/servicios/urlsdinamicas/config.service';
import { NgxSpinnerService } from "ngx-spinner";
import { catchError, filter, from, mergeMap, of, Subject, takeUntil } from 'rxjs';
import { v4 as uuidv4 } from 'uuid';
import { CompresionPdfService } from '@cima/util/servicios/compresionpdfsocket/compresionpdf.service';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-compression-pdf',
    template: `
        <p-dialog appendTo="body" [(visible)]="dialogVisible" [modal]="true" [closable]="false" [style]="{width: '60vw', height: '50vh'}" appendTo="body">
            <div class="flex flex-col justify-center items-center"  [style]="{height: '100%'}">
                @if(!compressing){
                    <div class="flex items-center justify-center">
                        <h3 class="text-primary">{{ titleUploadProgress }}</h3>
                    </div>
                    <div class="flex items-center justify-center mb-3">
                        <h6 classs="text-gray-300">{{ subTitleUploadProgress }}</h6>
                    </div>
                    <div class="flex items-center justify-center">
                        <span>{{ estimatedTime }}</span>
                    </div>
                    <div class="w-full items-center justify-center m-2">
                        <p-progressBar [value]="fileUploadProgress" [style]="{'height': '1.5rem'}"></p-progressBar>
                    </div>
                    <div class="flex items-center justify-center">
                        <p>{{ fileUploadProgress | number: '1.0-0' }}%</p>
                    </div>
                }

                @if(compressing){
                    <div class="flex items-center justify-center">
                        <h3 class="text-primary">Comprimiendo PDF...</h3>
                    </div>
                    <p-progressSpinner strokeWidth="4"></p-progressSpinner>
                    <div class="flex items-center justify-center mt-3">
                        <h6 classs="text-gray-300">{{ tittleTransformation }}</h6>
                    </div>
                }
            </div>
        </p-dialog>
    `,
    styleUrls: [],
    standalone: true,
    imports: [SharedModule]
})
export class CompresionPdfComponent implements OnDestroy {

    http = inject(HttpClient);

    @Output() eventoCompresionPdf = new EventEmitter<{ fileName: string, file: File, index: number, secomprimio: boolean, mensajeError: string, mensajeWarm: string, mensajeInfo: string, camposExtras: any }>();

    //Variable que controla el tamaño de los chunks
    chunkSize = 1 * 1024 * 1024; // 4 MB

    private unsubscribe$ = new Subject<void>();

    private task: string;
    private infoInterDelComponente: any;

    //Informacion para poder presentar la animacion de la carga de datos
    dialogVisible: boolean = false;
    compressing: boolean = false;
    titleUploadProgress: string = 'Subiendo archivo 1 de 1';
    fileUploadProgress: number = 0;
    subTitleUploadProgress: string = '';
    estimatedTime = 'Calculando…';

    tittleTransformation: string = 'Espera hasta que los archivos sean subidos y procesados! Puede que tarde un momento. :)';

    constructor(private spinner: NgxSpinnerService, private readonly configService: ConfigService, private readonly compresionPdfService: CompresionPdfService) { }

    subirPdfenPedazosParaComprimir(file: File, indexReg: number, porcentajeCompresion: string, camposExtras: any = null) {

        const fileSize = file.size;
        const name = file.name;
        const totalChunks = Math.ceil(fileSize / this.chunkSize);
        const uuid = uuidv4();  // Generar un UUID único para este archivo
        const stopUpload$ = new Subject<void>();  // Subject para detener el proceso en caso de error

        // Creamos un arreglo con todos los chunks
        const chunks = Array.from({ length: totalChunks }, (_, chunkIndex) => {
            const start = chunkIndex * this.chunkSize;
            const end = Math.min(start + this.chunkSize, fileSize);
            const chunk = file.slice(start, end);

            const formData = new FormData();
            formData.append('file', chunk);
            formData.append('name', name);
            formData.append('chunk', chunkIndex.toString());
            formData.append('chunks', totalChunks.toString());
            formData.append('task', uuid);
            formData.append('percent', porcentajeCompresion);

            return formData;
        });

        // Convertimos el array de chunks en un observable para procesar cada uno secuencialmente
        this.spinner.show();

        from(chunks).pipe(
            mergeMap((formData, index) => {
                return this.http.post(this.configService.getUrl('zima_pdf_api') + "/api/compressPdf", formData, { responseType: 'blob' }).pipe(
                    catchError(err => {
                        this.spinner.hide();
                        console.error('Error al enviar el chunk:', err);

                        // Llamar a verificarProcesoCompletado en caso de error
                        this.verificarProcesoCompletado(file, indexReg, name, err, camposExtras);

                        // Detener el proceso
                        stopUpload$.next();  // Emitir un evento para detener el proceso
                        stopUpload$.complete();  // Completar el observable
                        return of(null);  // Devolver un observable vacío para detener la cadena
                    })
                );
            }, 1),  // Procesar un chunk a la vez
            takeUntil(stopUpload$)  // Detener el proceso si se emite el stopUpload$
        ).subscribe({
            next: (response: Blob) => {
                if (response && response.size > 0) {
                    this.spinner.hide();
                    let fileName = name.replace('.pdf', '_compressed.pdf');
                    this.emisionBlobABase64(response, fileName, indexReg, camposExtras);
                }
            },
            complete: () => {
                console.log('Proceso de compresión completado o detenido debido a un error.');
            }
        });
    }

    private verificarProcesoCompletado(file: File, indexReg: number, fileName: string, error: any, camposExtras: any) {

        //Presenta el mensaje de error personalizado por un problem detail
        let errorMessage: string;
        if (typeof error === 'object' && error !== null && 'message' in error) {
            // Si el error es un objeto con una propiedad 'message', usa esa propiedad
            errorMessage = (error as { message: string }).message;
        } else {
            // Si no es ninguna de las anteriores, convierte error a cadena
            errorMessage = String(error);
        }

        let mensaje;
        if (errorMessage.includes('Unknown Error') || errorMessage == 'Internal Server Error') {
            mensaje = 'NO SE PUDO CONECTAR AL SERVIDOR DE COMPRESIÓN DE PDF.';
        } else {
            mensaje = this.manejoError(error);
        }
        // Emitir evento si hubo error
        this.eventoCompresionPdf.emit({ fileName: fileName, file: file, index: indexReg, secomprimio: false, mensajeError: mensaje, mensajeWarm: null, mensajeInfo: null, camposExtras });
        this.infoInterDelComponente = null;

    }

    /**
     * Metodo que emite el evento con el archivo comprimido en base64
     * @param pdfBlob archivo comprimido
     * @param fileName nombre del archivo
     * @param indexReg posicion del archivo en la lista
     */
    emisionBlobABase64(pdfBlob: Blob, fileName: string, indexReg: number, camposExtras: any) {
        const compressedFile = new File([pdfBlob], fileName, { type: 'application/pdf' });
        this.eventoCompresionPdf.emit({ fileName, file: compressedFile, index: indexReg, secomprimio: true, mensajeError: null, mensajeWarm: null, mensajeInfo: null, camposExtras });
    }

    /**
     * Metodo que muestra un mensaje de error
     * @param resp
     */
    private manejoError(resp: any): string {
        let mensaje = resp;
        if (resp?.message) {
            mensaje = resp?.message;
        }
        if (resp === 'Unknown Error' || resp === 'Gateway Timeout' || resp.name !== undefined && resp.name !== null && resp.name === 'HttpErrorResponse') {
            mensaje = 'ERROR DE CONEXIÓN CON EL SERVIDOR';
        }

        return mensaje;
    }


    /** ------------------------------------ SECCION PARA LA LOGICA DE LOS WEBSOCKETS ------------------------------------- */

    subirPdfenPedazosParaComprimirWS(file: File, indexReg: number, porcentajeCompresion: string, camposExtras: any = null): void {
        this.infoInterDelComponente = { file, indexReg, porcentajeCompresion, camposExtras };
        const fileSize = file.size;
        const name = file.name;
        const totalChunks = Math.ceil(fileSize / this.chunkSize);
        this.task = uuidv4();  // Generar un UUID único para este archivo

        this.compressing = false;
        this.dialogVisible = true; // Mostrar el diálogo de carga
        this.subTitleUploadProgress = `${name} (${this.formatFileSize(fileSize)})`;

        const estaConectado = this.compresionPdfService.validarConexion();

        if (!estaConectado) {
            this.dialogVisible = false;
            this.spinner.hide();
            this.eventoCompresionPdf.emit({ fileName: name, file: file, index: indexReg, secomprimio: false, mensajeError: null, mensajeWarm: null, mensajeInfo: 'NO ESTA HABILITADA LA CONEXIÓN CON EL SERVIDOR DE COMPRESIÓN PDF INTENTANDO DESDE OTRO PROCESO', camposExtras });
            this.infoInterDelComponente = null;
            return;
        }

        this.unsubscribe$ = new Subject<void>();
        this.subscribeToStatus();

        for (let chunkIndex = 0; chunkIndex < totalChunks; chunkIndex++) {
            const start = chunkIndex * this.chunkSize;
            const end = Math.min(start + this.chunkSize, fileSize);
            const chunk = file.slice(start, end);

            const reader = new FileReader();
            reader.onload = () => {
                const base64Chunk = (reader.result as string).split(',')[1]; // Quitar el prefijo de data URI

                // Enviar el chunk usando WebSocket
                this.compresionPdfService.enviar(
                    JSON.stringify({
                        type: 'compressPdf',
                        task: this.task,
                        request: {
                            base64PDF: base64Chunk,
                            name,
                            chunk: chunkIndex,
                            chunks: totalChunks,
                            task: this.task,
                            percent: porcentajeCompresion
                        }
                    })
                );

                // Actualizar progreso de carga
                this.fileUploadProgress = ((chunkIndex + 1) / totalChunks) * 100;
                this.estimatedTime = this.calcularTiempoRestante(this.fileUploadProgress);

            };
            reader.readAsDataURL(chunk);
        }
    }

    private subscribeToStatus(): void {
        // console.log("Suscribiendo...");
        this.compresionPdfService.verificarFlujoSocket()
            .pipe(takeUntil(this.unsubscribe$))
            .pipe(
                filter((message: any) => {
                    if (!message) {
                        // console.warn("Mensaje vacío o sin datos recibidos.");
                        return false;
                    }

                    // console.log("TRASK RECIBIDO:", message.task);
                    // console.log("TRASK INTERNO:", this.task);

                    // Filtra solo si el 'task' coincide y existe
                    return message.task === this.task || (message.cod === 'NOK' && !message.task) || (message.cod === 'CLOSE' && !message.task);
                })
            )
            .subscribe((message: any) => {
                // console.log("Estado del procesamiento:", message);
                if (message.cod === 'NOK' || message.cod === 'CLOSE') {
                    this.dialogVisible = false;
                    console.error('Error al enviar el chunk:', message.message);
                    this.verificarProcesoCompletado(this.infoInterDelComponente?.file, this.infoInterDelComponente?.indexReg, this.infoInterDelComponente?.name, message.message, this.infoInterDelComponente?.camposExtras);

                    // Emite un valor para cancelar la suscripción
                    this.unsubscribe$.next();
                }

                if (message.cod === 'OK' && message.pdfBase64) {
                    // console.log('PDF comprimido recibido:', message.pdfBase64);
                    this.dialogVisible = false;
                    const pdfBlob = new Blob([this.base64ToArrayBuffer(message.pdfBase64)], { type: 'application/pdf' });
                    this.emisionBlobABase64(pdfBlob, this.infoInterDelComponente?.name, this.infoInterDelComponente?.indexReg, this.infoInterDelComponente?.camposExtras);

                    // Emite un valor para cancelar la suscripción
                    this.unsubscribe$.next();
                    this.infoInterDelComponente = null;
                }

                if (message.cod === 'COMPRESSING') {
                    console.log('Comprimiendo PDF...');
                    // Activar estado de compresión y mostrar diálogo de "Comprimiendo PDF..."
                    this.compressing = true;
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

    formatFileSize(sizeInBytes: number): string {
        if (sizeInBytes < 1024) return `${sizeInBytes} bytes`;
        if (sizeInBytes < 1024 * 1024) return `${(sizeInBytes / 1024).toFixed(2)} KB`;
        if (sizeInBytes < 1024 * 1024 * 1024) return `${(sizeInBytes / 1024 / 1024).toFixed(2)} MB`;
        return `${(sizeInBytes / 1024 / 1024 / 1024).toFixed(2)} GB`;
    }

    calcularTiempoRestante(progress: number): string {
        const remainingTime = (100 - progress) * 0.1; // Factor ajustable
        return `${Math.ceil(remainingTime)} segundos restantes`;
    }

    // Método de limpieza al destruir el componente
    ngOnDestroy(): void {
        this.unsubscribeFromStatus();
    }

    // Método para desuscribirse
    private unsubscribeFromStatus(): void {
        // Emite para completar las suscripciones al destruir el componente
        this.infoInterDelComponente = null;
        this.unsubscribe$.next();
        this.unsubscribe$.complete();
    }

}
