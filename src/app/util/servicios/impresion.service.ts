import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Subject } from "rxjs";
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { DtoServicios } from '@cima/libreria/servicios/cima-lib-dto.servicios';
import { SocketimpresionService } from './socketimpresion.service';
import { Message } from '@cima/libreria/Message';
import { v4 as uuidv4 } from 'uuid';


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
export class ImpresionService {
  private subject = new Subject<string>();
  public servidorconectado = false;
  private numintentos = 3;
  private controlintentos = 0;

  constructor(public alertService: AlertService, private wss: SocketimpresionService, public dtoServicios: DtoServicios) {
    this.subject.next('SERVIDOR DESCONECTADO');
    this.inicializarWebSocket();
  }

  public inicializarWebSocket() {
    this.wss.obtenerListener().subscribe(event => {
      if (event.tipo === 'message') {
        let data = event.data;
        if (event.data.sender) {
          data = event.data.sender + ': ' + data;
        }
        const msgsrv = JSON.parse(data);
        this.subject.next(msgsrv.summary);
        // const msgs: Message[] = [];
        // msgs.push(JSON.parse(data));
        // this.alertService.mostrarMensaje(msgs);
        console.log('Mensaje recibido del servidor de impresión: ', msgsrv);
      }
      if (event.tipo === 'close') {
        this.servidorconectado = false;
        this.subject.next('SERVIDOR DESCONECTADO');
        const msgs: Message[] = [{ id: uuidv4(), severity: 'error', summary: 'CLIENTE IMPRESORA: SERVIDOR DE IMPRESIÓN DESCONECTADO' }];
        this.alertService.mostrarMensaje(msgs);
        this.controlintentos = this.controlintentos + 1;
        if (this.controlintentos <= this.numintentos) {
          this.conectarServidorImpresion();
        }
      }
      if (event.tipo === 'open') {
        this.servidorconectado = true;
        this.subject.next('SERVIDOR CONECTADO');
        this.controlintentos = 0;
        // let msgs : Message[] = [{ id: uuidv4(), severity: 'info', summary: 'CLIENTE IMPRESORA: SERVIDOR DE IMPRESIÓN CONECTADO EXITOSAMENTE' }];
        // this.alertService.mostrarMensaje(msgs);
      }
    });
  }

  conectarServidorImpresion(): void {
    this.wss.conectar();
  }

  imprimirTexto(jsonimprimir: any, host_impresora) {
    const request = new Object();
    request['datos'] = jsonimprimir;
    request['comando'] = 'imprimir';
    return this.envioImpresion(request, host_impresora);
  }

  imprimirTextoPlano(textoimprimir: any, host_impresora, isbold: boolean = false, isreceipt = false) {
    if (textoimprimir == null) {
      const msgs: Message[] = [];
      msgs.push({ id: uuidv4(), severity: 'error', summary: 'TEXTO A IMPRIMIR NO ENVIADO' });
      this.dtoServicios.mostrarMensaje(null, false, msgs, false, false);
      console.log('TEXTO A IMPRIMIR NO ENVIADO');
      return;
    }
    const request = new Object();
    request['datos'] = textoimprimir;
    request['comando'] = 'imprimirtextoplano';
    request['isbold'] = isbold;
    request['isreceipt'] = isreceipt;
    console.log('REQUEST imprimirTextoPlano ', request);
    return this.envioImpresion(request, host_impresora, isbold, isreceipt);
  }

  envioImpresion(request: any, host_impresora, isbold: boolean = false, isreceipt = false) {
    const hostnameimpresora = host_impresora;
    let msgs: Message[] = [];
    if (hostnameimpresora == null || hostnameimpresora === undefined) {
      msgs.push({ id: uuidv4(), severity: 'error', summary: 'NOMBRE DE IMPRESORA NO DEFINIDO' });
      this.dtoServicios.mostrarMensaje(null, false, msgs, false, false);
      console.log('NOMBRE DE IMPRESORA NO DEFINIDO');
      return false;
    }
    request['hostnameimpresora'] = hostnameimpresora;
    request['isbold'] = isbold;
    request['isreceipt'] = isreceipt;
    console.log('OBJETO IMPRESION ', request);
    const resp = this.wss.enviar(JSON.stringify(request));

    msgs = [{ id: uuidv4(), severity: resp['severity'], summary: resp['mensaje'] }];
    this.dtoServicios.mostrarMensaje(null, false, msgs, false, false);
    if (resp['severity'] !== undefined && resp['severity'] === 'success') {
      return true;
    }
    return false; // Retorna falso cuando existe algun error en la impresion.
  }


  public envioImpresionCartolaRecibo(textoRecibo: any, textoCartola, host_impresoraRecibo: string, host_impresoraCartola: string, isboldrecibo: boolean = false, isreceiptrecibo = false, isboldcartola: boolean = false, isreceiptcartola = false) {

    let msgs: Message[] = [];


    let listaPeticion = [];
    const request = new Object();
    request['datos'] = textoRecibo;
    request['comando'] = 'imprimirtextoplano';
    request['isbold'] = isboldrecibo;
    request['isreceipt'] = isreceiptrecibo;
    request['hostnameimpresora'] = host_impresoraRecibo;
    listaPeticion.push(request);

    const requestCartola = new Object();
    requestCartola['datos'] = textoCartola;
    requestCartola['comando'] = 'imprimirtextoplano';
    requestCartola['isbold'] = isboldcartola;
    requestCartola['isreceipt'] = isreceiptcartola;
    requestCartola['hostnameimpresora'] = host_impresoraCartola;
    listaPeticion.push(requestCartola);
    const resp = this.wss.enviar(JSON.stringify(listaPeticion));
    msgs = [{ id: uuidv4(), severity: resp['severity'], summary: resp['mensaje'] }];
    this.dtoServicios.mostrarMensaje(null, false, msgs, false, false);
    if (resp['severity'] !== undefined && resp['severity'] === 'success') {
      return true;
    }
    return false; // Retorna falso cuando existe algun error en la impresion.
  }

  obtenerObservable(): Observable<any> {
    return this.subject.asObservable();
  }

}
