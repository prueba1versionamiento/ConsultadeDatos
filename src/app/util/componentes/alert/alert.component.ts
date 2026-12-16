import { Component, OnInit } from '@angular/core';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { DtoServicios } from '@cima/libreria/servicios/cima-lib-dto.servicios';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { MessageService } from 'primeng/api';
import { Message } from '@cima/libreria/Message';
import { SharedModule } from '@cima/util/shared/shared.module';
import { AutofocusDirective } from '../directivas/autofocus.directive';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
    selector: 'app-alert',
    templateUrl: './alert.component.html',
    providers: [MessageService],
    standalone: true,
    imports: [SharedModule, AutofocusDirective],
})
export class AlertComponent implements OnInit {

    msgs: Message[] = [];

    msgsglow: Message[] = [];

    muestraAlerta = { mostrarmsg: false, mostrarlogout: false, mostrarAlertaCaducidad: false, msg: '' };

    msgSanitizado: SafeHtml = '';

    mostrarMensajes = false;

    esDialogAbierto = false;

    constructor(private alertService: AlertService, public dtoServicios: DtoServicios, public appService: AppService, private messageService: MessageService, private readonly sanitizer: DomSanitizer) { }

    ngOnInit() {
        setTimeout(() => {
            this.alertService.obtenerMensaje().subscribe(messages => {
                if (messages == null || messages === undefined) {
                    this.msgs = [];
                } else {
                    this.msgs = messages;
                }
                if (messages !== undefined) {
                    this.msgsglow = JSON.parse(JSON.stringify(messages));
                }
                this.messageService.clear();
                this.messageService.addAll(this.msgs);
            });

            this.alertService.obtenerMuestraAlerta().subscribe(ma => {
                this.muestraAlerta = ma;
                this.msgSanitizado = this.sanitizer.bypassSecurityTrustHtml(ma?.msg || '');
            });

        }, 0);
    }

    recargar() {
        window.location.href = location.origin;
        //location.reload();
        // this.appService.login = true;
    }

    public mantenerSesion() {
        this.appService.dtoServicios.iniciarAlertTimer();
        this.muestraAlerta.mostrarAlertaCaducidad = false;
        this.appService.consultarMenu();
    }

    public integerToFormatoFecha(valor: number): string {
        if (valor === null || valor === undefined) {
            return null;
        }
        // ejemplo yyyyMMdd 20170131    31 de enero del 2017
        const anio = valor.toString().substring(0, 4);
        const mes = valor.toString().substring(4, 6);
        const dia = valor.toString().substring(6, 8);
        const fecha = anio + '-' + mes + '-' + dia;
        return fecha;
    }

    limitarPalabras(texto: string, maxPalabras = 300): string {
        if (!texto) return '';

        const palabras = texto.split(/\s+/);
        return palabras.length > maxPalabras
            ? palabras.slice(0, maxPalabras).join(' ') + '...'
            : texto;
    }
}