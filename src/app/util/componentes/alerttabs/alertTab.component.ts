import { Component, OnInit, Input } from '@angular/core';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { DtoServicios } from '@cima/libreria/servicios/cima-lib-dto.servicios';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { MessageService } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';
import { Message } from '@cima/libreria/Message';

@Component({
    selector: 'app-alert-tab',
    templateUrl: './alertTab.component.html',
    providers: [MessageService],
    standalone: true,
    imports: [SharedModule]
})
export class AlertTabComponent implements OnInit {

    @Input()
    tabid = null;
    msgs: Message[] = [];

    msgsglow: Message[] = [];

    muestraAlerta = { mostrarmsg: false, mostrarlogout: false, mostrarAlertaCaducidad: false, msg: '' };

    constructor(private alertService: AlertService, public dtoServicios: DtoServicios, public appService: AppService, private messageService: MessageService) { }

    ngOnInit() {
        setTimeout(() => {
            if (this.tabid === null || this.tabid === undefined) {
                return;
            }
            this.alertService.obtenerMensajeTabs(this.tabid).subscribe(messages => {

                if (messages == null || messages === undefined) {
                    this.msgs = [];
                } else {
                    this.msgs = messages;
                }
                if (messages !== undefined) {
                    this.msgsglow = JSON.parse(JSON.stringify(messages));
                }

                this.alertService.obtenerMuestraAlertaTabs(this.tabid).subscribe(ma => {
                    this.muestraAlerta = ma;
                });

                if (this.msgs.length > 0) {
                    //La primera vez debe limpiar los mensajes
                    this.messageService.clear();
                }

                this.messageService.addAll(this.msgs);

            });
        }, 0);
    }
}
