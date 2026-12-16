import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
    providedIn: 'root',
})
export class SocketPdfService {

    private socket: WebSocket;

    private listener = new Subject<any>();

    public constructor() {
    }

    public conectar(): void {
        if (
            this.socket !== undefined && this.socket.readyState !== WebSocket.CLOSED) {
            return;
        }

        this.conectarUrl(environment.ZIMA_DESKTOP_WS_PDF, false);
    }

    private conectarUrl(url: string, esFallback: boolean): void {
        console.log(`Intentando conectar WebSocket: ${url}`);

        this.socket = new WebSocket(url);

        this.socket.onopen = event => {
            console.log(`WebSocket conectado: ${url}`);
            this.listener.next({ 'tipo': 'open', 'data': event });
        };
        this.socket.onclose = event => {
            this.listener.next({ 'tipo': 'close', 'data': event });
        };
        this.socket.onmessage = event => {
            this.listener.next({ 'tipo': 'message', 'data': event.data });
        };


        this.socket.onerror = event => {
            console.error(`Error conectando WebSocket: ${url}`);

            if (!esFallback) {
                this.conectarFallback();
            }
        };

    }

    private conectarFallback(): void {
        // Evitamos que el socket anterior interfiera
        if (this.socket) {
            this.socket.close();
        }

        console.log(
            `Intentando conexión WebSocket alternativa: ${environment.ZIMA_DESKTOP_WS_PDF_V1}`
        );

        this.conectarUrl(
            environment.ZIMA_DESKTOP_WS_PDF_V1,
            true
        );
    }

    public enviar(data: string) {
        if (this.socket === undefined || this.socket.readyState === WebSocket.CLOSED) {
            return false;
        }
        this.socket.send(data);
        return true;
    }

    public cerrar() {
        if (this.socket && this.socket.readyState !== WebSocket.CLOSED) {
            this.socket.close();
        } else {
            console.warn('El socket ya está cerrado o no está inicializado.');
        }
    }

    public obtenerListener() {
        return this.listener.asObservable();
    }

}
