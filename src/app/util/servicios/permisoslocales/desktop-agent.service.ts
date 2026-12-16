import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

export interface DesktopAgentRequest {
    nombre: string;
    accion: () => void;
}

@Injectable({
    providedIn: 'root'
})
export class DesktopAgentService {

    private readonly solicitudManualSubject = new Subject<DesktopAgentRequest>();

    readonly solicitudManual$ = this.solicitudManualSubject.asObservable();

    /**
     * Solicitud realizada directamente por el usuario.
     *
     * Se utiliza desde los botones de conexión.
     */
    solicitarConexionManual(
        nombre: string,
        accion: () => void
    ): void {

        this.solicitudManualSubject.next({
            nombre,
            accion
        });
    }
}