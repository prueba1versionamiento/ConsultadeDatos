import { Injectable } from '@angular/core';
import { Subject } from "rxjs";
import { HttpClient } from '@angular/common/http';
import { HttpHeaders } from '@angular/common/http';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { DtoServicios } from '@cima/libreria/servicios/cima-lib-dto.servicios';
import { HttpParams } from '@angular/common/http';
import { map } from "rxjs/operators";

/**
 * Servicio de consumo de api panini
 */
@Injectable({
  providedIn: 'root',
})
export class PaniniService {

  config = { protocolo: 'http://', host: 'localhost', port: '8080' };

  apiMethods = {
    configurar: { code: 'P-001', path: '/config', name: 'CONFIGURAR', action: 'Configurando...' },
    encender: { code: 'P-002', path: '/connect', name: 'ENCENDER', action: 'Encendiendo...' },
    apagar: { code: 'P-003', path: '/disconnect', name: 'APAGAR', action: 'Apagando...' },
    escanear: { code: 'P-004', path: '/scan', name: 'ESCANEAR', action: 'Escaneando...' },
    liberar: { code: 'P-005', path: '/freetrack', name: 'LIBERAR', action: 'Liberando...' },
    detener: { code: 'P-006', path: '/stop', name: 'DETENER', action: 'Deteniendo...' },
    obtenerDocs: { code: 'P-007', path: '/getitemlist', name: 'OBTENER DOCUMENTO', action: 'Obteniendo documento...' },
    removerDoc: { code: 'P-008', path: '/removeitemfromlist', name: 'REMOVER DOCUMENTO', action: 'Removiendo documento...' },
    obtenerErrorEquipo: { code: 'P-009', path: '/getdeviceexception', name: 'OBTENER ERROR DISPOSITIVO', action: 'Obteniendo error equipo...' },
    obtenerEstadoEquipo: { code: 'P-010', path: '/currentdevicestate', name: 'OBTENER ESTADO DISPOSITIVO', action: 'Obteniendo estado equipo...' },
  };

  public appinstid = '32AF7979-7DAD-4E5D-B9A9-3545960F4D7C';

  private urlPanini: string = null;

  private respuestapanini: any = null;

  private subject = new Subject<string>();

  public mostrarDialogoLoading = false;

  public msgDialogoLoadingOrg = 'Procesando...';

  public msgDialogoLoading = 'Procesando...';


  constructor(private http: HttpClient, public alertService: AlertService, public dtoServicios: DtoServicios) {
    this.subject.next('SERVIDOR DESCONECTADO');

    this.urlPanini = this.config.protocolo + this.config.host + ':' + this.config.port;
  }

  ejecutarRestPaniniPost(apimethod: string, params: Object, headers: HttpHeaders, ocultarMsg = true) {
    this.mostrarDialogoLoading = true;
    return this.http.post(this.urlPanini + apimethod, params, { observe: 'response', headers: headers, responseType: 'text' })
      .pipe(
        map(resp => {
          if (ocultarMsg) {
            this.mostrarDialogoLoading = false;
            this.msgDialogoLoading = this.msgDialogoLoadingOrg;
          }
          return resp.body;
        })
      );
  }

  ejecutarRestPaniniGet(apimethod: string, params: HttpParams, headers: HttpHeaders, responseTipo = null, ocultarMsg = true) {
    this.mostrarDialogoLoading = true;
    if (responseTipo == null || responseTipo === '') {
      responseTipo = 'text';
    }

    return this.http.get(this.urlPanini + apimethod, { headers: headers, observe: 'body', params: params, responseType: responseTipo })
      .pipe(
        map(resp => {
          if (ocultarMsg) {
            this.mostrarDialogoLoading = false;
            this.msgDialogoLoading = this.msgDialogoLoadingOrg;
          }
          return resp;
        })
      );
  }

}
