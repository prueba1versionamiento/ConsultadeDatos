import { Message } from '@cima/libreria/Message';
import { v4 as uuidv4 } from 'uuid';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { EventEmitter } from '@angular/core';
import { NgxSpinnerService } from "ngx-spinner";
import { environment } from "src/environments/environment";

export class HuellaEnrolamientoUtil {

  private socket: WebSocket;

  public onEnrollmentCompleteListener: EventEmitter<any> = new EventEmitter();

  public numeroTemplates = 3;

  public enrolado = false;

  public conectado = false;

  public imagenCapturada;

  public isLov = false;

  public constructor(public alertService: AlertService, private spinner: NgxSpinnerService, isLov) {
    this.isLov = isLov;
  }

  public conectar(): void {
    this.spinner.show();

    if (this.socket !== undefined && this.socket.readyState !== WebSocket.CLOSED) {
      this.spinner.hide();
      this.conectado = true;
      return;
    }

    this.socket = new WebSocket(environment.ZIMA_DESKTOP_WS_HUELLA_ENROLA);
    this.socket.onopen = event => {
      this.spinner.hide();
      this.conectado = true;
      const msgs: Message[] = [{
        id: uuidv4(), severity: 'info', summary: 'ZIMA DESKTOP UTIL conectado'
      }];
      // this.mostrarMensajeHuella(msgs);
    };
    this.socket.onclose = event => {
      this.spinner.hide();
      this.conectado = false;
    };
    this.socket.onerror = event => {
      this.spinner.hide();
      this.conectado = false;
      const msgs: Message[] = [{
        id: uuidv4(), severity: 'error', summary: 'ZIMA DESKTOP UTIL NO INICIADO'
      }];
      this.mostrarMensajeHuella(msgs);
    };
    this.socket.onmessage = event => {
      this.spinner.hide();
      const resp = JSON.parse(event.data);

      let cod = resp.cod;
      let comando = resp.comando;
      let summary = resp.summary;
      let severity = resp.severity;

      const msgs: Message[] = [{ id: uuidv4(), severity: severity, summary: summary }];

      if (comando == "OnPutOn" || comando == "OnTakeOff") {
        this.mostrarMensajeHuella(msgs);
      }
      if (comando == "OnStop") {
        this.mostrarMensajeHuella(msgs);
      }
      if (comando == "OnEnrollmentError") {
        this.mostrarMensajeHuella(msgs);
      }
      if (comando == "UpdateScreenImage") {
        // this.alertService.mostrarMensaje(msgs);
        this.imagenCapturada = resp.imagen;

      }
      if (comando == "OnEnrollmentComplete") {
        this.mostrarMensajeHuella(msgs);

        if (cod == 'OK') {
          this.enrolado = true;
          this.onEnrollmentCompleteListener.emit({ exito: true, 'calidad': resp.calidad, 'plantilla': resp.plantilla, 'ip': resp.ip });
        } else {
          this.onEnrollmentCompleteListener.emit({ exito: false });
        }

        this.cerrar(false);
      }
    };
  }

  public enrolar(): Object {
    this.spinner.show();

    if (this.socket === undefined || this.socket.readyState === WebSocket.CLOSED) {
      const msgs: Message[] = [{
        id: uuidv4(), severity: 'error', summary: 'Servicio de enrolamiento desonectado'
      }];
      this.mostrarMensajeHuella(msgs);
      this.spinner.hide();
      return;
    }

    this.enrolado = false;

    let data: any = {};
    data.comando = "ENROL";
    data.numeroTempaltes = this.numeroTemplates;
    // data.cpersona = cpersona;

    let request = JSON.stringify(data)

    this.socket.send(request);

    // const msgs: Message[] = [{ id: uuidv4(), severity: 'success', summary: 'Inicio de enrolamiento];
    // this.alertService.mostrarMensaje(msgs);
  }

  public cerrar(mostrarMensaje = true) {
    if (!this.socket) {
      this.spinner.hide();
      return;
    }
    this.socket.close();
    this.conectado = false;

    if (mostrarMensaje) {
      const msgs: Message[] = [{
        id: uuidv4(), severity: 'info', summary: 'Servicio de enrolamiento desconectado'
      }];
      // this.mostrarMensajeHuella(msgs);
    }
  }

  private mostrarMensajeHuella(msgs) {
    if (this.isLov) {
      this.alertService.mostrarMensajeDialog(msgs);
    } else {
      this.alertService.mostrarMensaje(msgs);
    }
  }
}
