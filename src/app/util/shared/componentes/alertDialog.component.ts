import { Component, OnInit } from '@angular/core';
import { Message } from '@cima/libreria/Message';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { MessageModule } from 'primeng/message';

@Component({
  selector: 'app-alert-dialog',
  templateUrl: './alertDialog.component.html',
  standalone: true,
  imports: [MessageModule]
})
export class AlertDialogComponent implements OnInit {

  msgs: Message[] = [];

  muestraAlerta = { mostrarmsg: false, mostrarlogout: false, mostrarAlertaCaducidad: false, msg: '' };

  constructor(private alertService: AlertService, public appService: AppService) { }

  ngOnInit() {
    setTimeout(() => {
      this.alertService.obtenerMensajeDialog().subscribe(messages => {
        if (messages == null || messages === undefined) {
          this.msgs = [];
        } else {
          this.msgs = messages;
        }
      });

      this.alertService.obtenerMuestraAlertaDialog().subscribe(ma => {
        this.muestraAlerta = ma;
      });
    }, 0);
  }

}
