import { AfterViewInit, Component, OnDestroy, OnInit } from '@angular/core';
import { CompresionPdfService } from '@cima/util/servicios/compresionpdfsocket/compresionpdf.service';
import { SharedModule } from '@cima/util/shared/shared.module';
import { ProgressBarModule } from 'primeng/progressbar';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { Subject, takeUntil } from 'rxjs';
import { DesktopAgentService } from '@cima/util/servicios/permisoslocales/desktop-agent.service';


@Component({
    selector: 'app-conexion-compression-pdf',
    templateUrl: './conexioncompresionpdf.component.html',
    styleUrls: [],
    standalone: true,
    imports: [SharedModule, ProgressBarModule, ProgressSpinnerModule]
})
export class ConexionCompresionPdfComponent implements OnInit, AfterViewInit, OnDestroy {

    servidorconectado = false;
    ultimomsgservidor: any;
    display = false;

    private unsubscribe$ = new Subject<void>();

    constructor(
        private compresionPdfService: CompresionPdfService,
        private readonly desktopAgentService: DesktopAgentService
    ) { }

    ngOnInit() {
        setInterval(() => {
            this.servidorconectado = this.compresionPdfService.validarConexion();
        }, 500);
    }

    ngAfterViewInit(): void {
        this.suscripcionSocketPDF();
    }

    mostrarDialogo() {
        this.display = true;
    }

    getBotonClases(): string {
        return 'p-button-rounded impresora ' + (this.servidorconectado ? 'p-button-success bg-green-600' : 'p-button-danger');
    }

    // Método para desuscribirse
    private unsubscribeFromStatus(): void {
        // Emite para completar las suscripciones al destruir el componente
        this.unsubscribe$.next();
        this.unsubscribe$.complete();
    }

    conectarServidorPdf(): void {
        this.desktopAgentService.solicitarConexionManual(
            'Servicio de compresión PDF de Zima',
            () => {
                console.log('Solicitud de conexion a servidor para pdf');
                this.compresionPdfService.conectarServidorPdf();

            }
        );
    }


    ngOnDestroy(): void {
        this.unsubscribeFromStatus();
    }

    /**
     * Método para suscribirse al socket de seguridad
     * @returns void
     * */
    private suscripcionSocketPDF(): void {
        this.compresionPdfService.verificarFlujoSocket()
            .pipe(takeUntil(this.unsubscribe$))
            .subscribe((info: any) => {
                this.servidorconectado = this.compresionPdfService.validarConexion();
                if (info.cod === 'CLOSE' || info.cod === 'CONECTADO') {
                    this.ultimomsgservidor = info.message;
                }
            });
    }

}
