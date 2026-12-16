import { Message } from '@cima/libreria/Message';
import { v4 as uuidv4 } from 'uuid';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { EventEmitter } from '@angular/core';
import { NgxSpinnerService } from "ngx-spinner";
import { environment } from "src/environments/environment";

export class HuellaCapturaUtil {

  private socket: WebSocket;

  public onCaptureCompleteListener: EventEmitter<any> = new EventEmitter();

  public onImageUpdateListener: EventEmitter<any> = new EventEmitter();

  public capturado = false;

  public conectado = false;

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

    this.socket = new WebSocket(environment.ZIMA_DESKTOP_WS_HUELLA_CAPTURA);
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
      if (comando == "OnCaptureError") {
        this.mostrarMensajeHuella(msgs);
      }
      if (comando == "UpdateScreenImage") {
        this.onImageUpdateListener.emit({ 'imagen': resp.imagen });
      }
      if (comando == "OnCaptureComplete") {
        this.mostrarMensajeHuella(msgs);

        if (cod == 'OK') {
          this.capturado = true;
          this.onCaptureCompleteListener.emit({ exito: true, 'plantilla': resp.plantilla, 'ip': resp.ip });
        } else {
          this.onCaptureCompleteListener.emit({ exito: false });
        }

        this.cerrar(false);
      }
    };
  }

  public capturar(): Object {
    this.spinner.show();
    if (this.socket === undefined || this.socket.readyState === WebSocket.CLOSED) {
      const msgs: Message[] = [{
        id: uuidv4(), severity: 'error', summary: 'Servicio de enrolamiento desonectado'
      }];
      this.mostrarMensajeHuella(msgs);
      this.spinner.hide();
      return;
    }

    this.capturado = false;

    let data: any = {};
    data.comando = "CAPTURE";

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
      this.mostrarMensajeHuella(msgs);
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
