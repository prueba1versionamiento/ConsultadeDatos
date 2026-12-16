import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { LocalNetworkAccessService, LocalNetworkAccessStatus } from './local-network-access.service';
import { DesktopAgentRequest, DesktopAgentService } from './desktop-agent.service';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';

@Component({
    selector: 'app-desktop-agent-dialog',
    templateUrl: 'local-network-access.component.html',
    standalone: true,
    imports: [DialogModule, ButtonModule],

})
export class DesktopAgentDialogComponent implements OnInit, OnDestroy {


    mostrarDialogoHttps = false;
    mostrarDialogoDenied = false;

    agenteActual = '';

    private accionPendiente?: () => void;

    private subscriptionManual?: Subscription;


    constructor(
        private readonly desktopAgentService: DesktopAgentService,
        private readonly localNetworkAccessService: LocalNetworkAccessService
    ) {
    }


    ngOnInit(): void {
        console.log('DesktopAgentDialogComponent inicializado');

        this.subscriptionManual =
            this.desktopAgentService.solicitudManual$
                .subscribe(request => {

                    this.procesarSolicitudManual(request);

                });
    }


    ngOnDestroy(): void {
        this.subscriptionManual?.unsubscribe();
    }


    private async procesarSolicitudManual(request: DesktopAgentRequest): Promise<void> {

        this.agenteActual = request.nombre;
        this.accionPendiente = request.accion;

        const estado = await this.localNetworkAccessService.verificarAccesoLocal();

        switch (estado) {

            case 'granted':
            case 'prompt':
            case 'unsupported':

                this.accionPendiente?.();
                this.limpiarAccionPendiente();
                break;

            case 'denied':

                this.mostrarDialogoDenied = true;
                break;

            case 'insecure-context':

                this.mostrarDialogoHttps = true;
                break;
        }
    }


    private limpiarAccionPendiente(): void {
        this.accionPendiente = undefined;
    }

    cerrarDialogoHttps(): void {
        this.mostrarDialogoHttps = false;
        this.limpiarAccionPendiente();
    }

    cerrarDialogoDenied(): void {
        this.mostrarDialogoDenied = false;
        this.limpiarAccionPendiente();
    }


    /**
     * Después de que el usuario habilite el permiso
     * manualmente en el navegador, puede volver a intentar.
     */
    reintentarConexion(): void {

        this.mostrarDialogoDenied = false;
        this.mostrarDialogoHttps = false;

        const accion = this.accionPendiente;

        this.limpiarAccionPendiente();

        if (accion) {
            accion();
        }
    }

}