import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { DtoServicios } from '@cima/libreria/servicios/cima-lib-dto.servicios';
import { SocketPdfService } from './socketpdf.service';
import { NgxSpinnerService } from "ngx-spinner";

/**
 * Servicio para enviar a imprimir directamenta a una impresora
 *
 * Comandos:
 * conectar -> Realiza la conexion a la impresora
 * imprimir -> Ejecuta, envia a realizar una impresion
 */
@Injectable({
    providedIn: 'root',
})
export class CompresionPdfService {
    private subject = new Subject<{ cod: string, task: string, message: string, pdfBase64: string }>();
    private conectado: boolean = false;

    constructor(private wss: SocketPdfService, public dtoServicios: DtoServicios, private spinner: NgxSpinnerService) {
        this.inicializarWebSocket();
    }

    public inicializarWebSocket() {
        this.wss.obtenerListener().subscribe(event => {
            if (event?.tipo === 'message') {
                this.conectado = true;
                try {
                    if (!event?.data) {
                        this.subject.next(null);
                        return;
                    }

                    this.subject.next(JSON.parse(event.data));
                } catch (error) {
                    console.error("Error al parsear el mensaje:", error);
                    this.subject.next(null);
                }

            }
            if (event?.tipo === 'close') {
                this.conectado = false;
                this.spinner.hide();

                let message: string = '';
                // if (this.controlintentos === 0) {
                message = 'NO SE PUDO CONECTAR AL SERVIDOR COMPRESIÓN PDF.';
                // } else {
                //     message = `NO SE PUDO CONECTAR AL SERVIDOR COMPRESIÓN PDF. INTENTANDO RECONECTAR ${this.controlintentos}/${this.numintentos}...`;
                // }

                this.subject.next({ cod: 'CLOSE', task: null, message: message, pdfBase64: null });

                // this.controlintentos = this.controlintentos + 1;
                // if (this.controlintentos <= this.numintentos) {
                //     setTimeout(() => {
                //         this.conectarServidorPdf();
                //     }, 5000);
                // }
                // if (this.controlintentos > this.numintentos) {
                //     message = 'INTENTE RECONECTAR, UNA VEZ QUE EL SERVICIO ESTÉ DISPONIBLE.';
                //     this.subject.next({ cod: 'CLOSE', task: null, message: message, pdfBase64: null });
                // }


            }
            if (event?.tipo === 'open') {
                this.conectado = true;
                //this.controlintentos = 0;
                this.subject.next({ cod: 'CONECTADO', task: null, message: 'SERVIDOR CONECTADO', pdfBase64: null });
            }
        });
    }

    conectarServidorPdf(): void {
        this.wss.conectar();
    }

    verificarFlujoSocket(): Observable<any> {
        return this.subject.asObservable();
    }

    public enviar(data: string): boolean {
        return this.wss.enviar(data);
    }

    public validarConexion(): boolean {
        return this.conectado;
    }

    cerrarConexion() {
        this.wss.cerrar();
    }


}
