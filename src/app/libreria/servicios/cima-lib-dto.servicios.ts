import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AlertService } from './cima-lib-alert.service';
import { HttpParams } from '@angular/common/http';
import { HttpHeaders } from '@angular/common/http';
import { ConfirmationService } from 'primeng/api';
import * as CryptoJS from 'crypto-js';
import { NgxSpinnerService } from "ngx-spinner";

import { catchError, retry } from 'rxjs/operators';
import { map } from "rxjs/operators";
import { firstValueFrom, Observable, timer } from 'rxjs';
import { Message } from '../Message';
import { v4 as uuidv4 } from 'uuid';

declare var $: any;

@Injectable()
export class Radicacion {
  public ccompania: number;
  public csucursal: number;
  public cagencia: number;
  public cusuario: string;
  public ccanal: string;
  public ncompania: string;
  public nsucursal: string;
  public nagencia: string;
  public np: string;
  public ftrabajo: string;
  public fcontable: string;
  public host_imp_slip: string;
  public host_imp_recibo: string;
  public ts: number;
  avatar: any;
  public clientezima: string

  constructor() {
  }
}

@Injectable({
  providedIn: 'root',
})
export class DtoServicios {

  config: any = { ismovil: false, isbackendjava: true, isjwt: true, ccanal: '', encriptar: true, baseUrl: '', useKeycloak: false };
  // se define en app.component

  public urlConsultar = '';

  public urlMantener = '';

  public urlLogin = '';

  /**Objeto que gurada datos temporales utiiados en la transaccion. */
  public mradicacion: Radicacion;

  public ipreal = ' ';

  public isconsultoip = false;

  public msgDialogoLoadingOrg = 'Procesando...';

  public msgDialogoLoading = 'Procesando...';

  public skipLocationChange = false;

  /**Objeto que contine mensajes aplicativos. */
  public msgs: Message[] = [];

  /* Variable que hace referencia al objeto que retorna el "setTimeout" de javascript para poder encerarlo */
  public alertTimer;

  public processTimer;

  public TIME = 50; // in seconds para informar al usuario que la se session se va a inactivar.

  public countTimer = this.TIME;

  public timer_is_on = 0;

  private rTCPeerConnection: any = null;

  // Variables movil
  public alertCtrl: any = null;

  public loadingCtrl: any = null;

  public navCtrl: any = null;

  public storage: any = null;

  public device: any = null;

  /**Objeto que guarda la cabecera de las peticiones en  movil */
  public c: any;

  public serialprueba = '28be738a716e2d14';
  //

  k: any = null;

  v: any = null;


  constructor(private http: HttpClient, public alertService: AlertService, public confirmationService: ConfirmationService, private spinner: NgxSpinnerService) {
  }

  public inicializarUrls() {
    this.urlConsultar = this.config.baseUrl + '/consultar';
    this.urlMantener = this.config.baseUrl + '/mantener';
    this.urlLogin = this.config.baseUrl + '/login';

    // Si es movil carga datos de request y actualiza radicacion
    if (this.config.ismovil && !this.estaVacio(this.storage)) {
      this.storage.get('c').then((val) => {
        this.c = val;
      });
      this.storage.get('mradicacion').then((val) => {
        if (val == null || val === undefined) {
          this.mradicacion = new Radicacion();
        } else {
          this.actualizarRadicacion(JSON.parse(val));
        }
      });
    }
  }

  public dateParser(key, value) {
    const reISOFull = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2}(?:\.\d*))(?:Z|(\+|-)([\d|:]*))?$/;
    if (typeof value === 'string' && value.indexOf(':00:00') > 0) {
      const a = reISOFull.exec(value);
      if (a) {
        const anio = value.substr(0, 4);
        const mes = value.substr(5, 2);
        const dia = value.substr(8, 2);
        return new Date(anio + '-' + mes + '-' + dia + ' 00:00:00');
      }
    }
    return value;
  }

  public dateString(key, value) {
    const reISOFull = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2}(?:\.\d*))(?:Z|(\+|-)([\d|:]*))?$/;
    if (typeof value === 'string') {
      const a = reISOFull.exec(value);
      if (a) {
        const f = new Date(value);
        const currDate = f.getDate();
        const currMonth = f.getMonth() + 1;
        const currYear = f.getFullYear();
        let monthstr = '' + currMonth;
        let daystr = '' + currDate;
        if (currMonth < 10) { monthstr = '0' + currMonth; }
        if (currDate < 10) { daystr = '0' + currDate; }
        return currYear + '-' + monthstr + '-' + daystr + ' 00:00:00';
      }
    }
    return value;
  }

  public consultarIpLocal() {
    if (this.isconsultoip) {
      return;
    }
    const win: any = window;
    win.RTCPeerConnection = win.RTCPeerConnection || win.mozRTCPeerConnection || win.webkitRTCPeerConnection;
    if (win.RTCPeerConnection === undefined) {
      return;
    }
    if (this.rTCPeerConnection == null) {
      this.rTCPeerConnection = new RTCPeerConnection({ iceServers: [] });
    }
    const noop = function () { };
    try {
      this.rTCPeerConnection.createDataChannel('');
      this.rTCPeerConnection.createOffer(this.rTCPeerConnection.setLocalDescription.bind(this.rTCPeerConnection), noop);    // create offer and set local description
      this.rTCPeerConnection.onicecandidate = this.registraIp;
    } catch (e) { }
  }

  registraIp = (ice) => {
    if (!ice || !ice.candidate || !ice.candidate.candidate) {
      return;
    }
    const resp = /([0-9]{1,3}(\.[0-9]{1,3}){3})/.exec(ice.candidate.candidate);
    if (resp != null && resp.length > 0) {
      this.ipreal = resp[0];
      this.isconsultoip = true;
    }
  }

  /**Llamar al servicio rest de consulta */
  public ejecutarConsultaRest(rqConsulta: any, params: { tabindex: number; baseurl: string | null | undefined; loading?: boolean }): Observable<any> {
    //LLEGUE AL METODO DE ONSULTA
    if (this.estaVacio(params)) {
      params = { tabindex: 0, loading: true, baseurl: '' };
    }
    if (this.estaVacio(params.loading)) {
      params.loading = true;
    }

    this.iniciarAlertTimer();
    const login = (rqConsulta.login === null || rqConsulta.login === undefined) ? true : rqConsulta.login;
    if (rqConsulta && !login) {
      rqConsulta.c = this.getCabeceraNoLogin(rqConsulta);
    } else {
      rqConsulta.c = this.getCabecera(rqConsulta, params.tabindex);
    }

    if (this.config.ismovil) {
      rqConsulta.s = this.device.uuid || this.serialprueba;
    }

    let rq = JSON.stringify(rqConsulta, this.dateString);
    if (this.config.encriptar) {
      rq = this.encriptar(rq);
    }

    let headersc = new HttpHeaders();
    headersc = headersc.set('Content-Type', 'application/json');

    if (params.loading) {
      this.spinner.show();
      if (this.config.ismovil) {
        this.loadingCtrl.present();
      }
    }

    let url = this.urlConsultar;
    if (!this.estaVacio(params.baseurl)) {
      url = params.baseurl + '/consultar';
    }
    return this.http.post(url, rq, { observe: 'response', headers: headersc, responseType: 'text' })
      .pipe(map(resp => {
        this.spinner.hide();
        const respbody: any = resp.body;
        if (this.config.encriptar) {
          // respbody = this.desencriptar(respbody);
        }
        const r = JSON.parse(respbody, this.dateParser);
        if (resp.headers.get(this.config.ccanal + '-x-auth-token') != null && resp.headers.get(this.config.ccanal + '-x-auth-token') !== '') {
          localStorage.setItem('jwt', resp.headers.get(this.config.ccanal + '-x-auth-token'));
        }
        if (this.config.ismovil) {
          this.loadingCtrl.dismiss();
        }
        // this.msgDialogoLoading = this.msgDialogoLoadingOrg;
        return r;
      })).pipe(
        catchError(error => { this.spinner.hide(); return this.handleError(error); })
      );
  }

  public ejecutarConsultaRestGenericaPost(url, rqConsulta: any, loading = false) {
    this.iniciarAlertTimer();
    let rq = JSON.stringify(rqConsulta);
    const headers = new HttpHeaders();

    if (loading) {
      this.spinner.show();
    }

    if (this.config.encriptar) {
      rq = this.encriptar(rq);
    }

    return this.http.post(url, rq, { observe: 'response', headers })
      .pipe(map(resp => {
        this.spinner.hide();
        const r = resp.body;
        this.msgDialogoLoading = this.msgDialogoLoadingOrg;
        return r;
      }));
  }

  public ejecutarConsultaRestGenericaGet(url, rqConsulta: any, loading = false) {
    this.iniciarAlertTimer();
    const rq = JSON.stringify(rqConsulta);
    const headers = new HttpHeaders();

    if (loading) {
      this.spinner.show();
    }
    const params: HttpParams = new HttpParams();
    if (rqConsulta != null) {
      Object.keys(rqConsulta).map(key => {
        params.set(key, rqConsulta[key]);
      });
    }

    return this.http.get(url, { observe: 'response', headers, params })
      .pipe(map(resp => {
        this.spinner.hide();
        const r = resp.body;
        this.msgDialogoLoading = this.msgDialogoLoadingOrg;
        return r;
      }));
  }

  /**Manejo de respuesta de la base de datos cuando existe un error */
  private handleError(error: any) {
    return Promise.reject(error);
  }


  /**Llamar al servicio rest de consulta */
  ejecutarRestMantenimiento(rqMan: any, params: { tabindex: number; baseurl?: string | null | undefined; absoluteurl?: string | null | undefined }) {
    if (this.estaVacio(params)) {
      params = { tabindex: 0, baseurl: null, absoluteurl: null };
    }

    this.iniciarAlertTimer();
    const login = (rqMan.login === null || rqMan.login === undefined) ? true : rqMan.login;
    if (rqMan && !login) {
      rqMan.c = this.getCabeceraNoLogin(rqMan);
    } else {
      rqMan.c = this.getCabecera(rqMan, params.tabindex);
    }

    let withCredentialsc = true;
    if (this.config.ismovil) {
      rqMan.s = this.device.uuid || this.serialprueba;
      withCredentialsc = false;
    }

    let rq = JSON.stringify(rqMan, this.dateString);
    if (this.config.encriptar) {
      rq = this.encriptar(rq);
    }

    let headersc = new HttpHeaders();
    headersc = headersc.set('Content-Type', 'application/json');

    if (this.config.ismovil) {
      this.loadingCtrl.present();
    }
    this.spinner.show();

    let url = this.urlMantener;
    if (!this.estaVacio(params.baseurl)) {
      url = params.baseurl + '/mantener';
    }
    if (!this.estaVacio(params.absoluteurl)) {
      url = String(params.absoluteurl);
    }

    return this.http.post(url, rq, { observe: 'response', headers: headersc, responseType: 'text' })
      .pipe(map(resp => {
        this.spinner.hide();
        const respbody = resp.body;
        if (this.config.encriptar) {
          // respbody = this.desencriptar(respbody);
        }
        const r = JSON.parse(respbody, this.dateParser);
        if (resp.headers.get(this.config.ccanal + '-x-auth-token') != null && resp.headers.get(this.config.ccanal + '-x-auth-token') !== '') {
          localStorage.setItem('jwt', resp.headers.get(this.config.ccanal + '-x-auth-token'));
        }
        if (this.config.ismovil) {
          this.loadingCtrl.dismiss();
        }
        this.msgDialogoLoading = this.msgDialogoLoadingOrg;
        return r;
      })).pipe(
        catchError(error => { this.spinner.hide(); return this.handleError(error); })
      );
  }

  /**Llamar al servicio rest de consulta */
  ejecutarLogin(ccompania: number, usuario: string, password: string, transaccion: string, rqDatos: any = null) {
    let rqLogin = this.getRequestLogin(ccompania, usuario, password, transaccion);
    if (!this.estaVacio(rqDatos)) {
      rqLogin = Object.assign(rqLogin, rqDatos);
    }

    let rq = JSON.stringify(rqLogin);
    if (this.config.encriptar) {
      rq = this.encriptar(rq);
    }
    let headersc = new HttpHeaders();
    headersc = headersc.set('Content-Type', 'application/json');

    let withCredentialsc = true;
    if (this.config.ismovil) {
      rqLogin['s'] = this.device.uuid || this.serialprueba;
      withCredentialsc = false;
    }
    this.spinner.show();
    this.mradicacion = new Radicacion();
    return this.http.post(this.urlLogin, rq, { observe: 'response', headers: headersc, withCredentials: withCredentialsc, responseType: 'text' })
      .pipe(map(resp => {
        this.spinner.hide();
        const respbody = resp.body;
        if (this.config.encriptar) {
          // respbody = this.desencriptar(respbody);
        }
        const r = JSON.parse(respbody, this.dateParser);
        if (!this.estaVacio(r.mradicacion) && !this.estaVacio(r.mradicacion.token)) {
          localStorage.setItem('jwt', r.mradicacion.token);
        }
        else if (resp.headers.get(this.config.ccanal + '-x-auth-token') != null && resp.headers.get(this.config.ccanal + '-x-auth-token') !== '') {
          localStorage.setItem('jwt', resp.headers.get(this.config.ccanal + '-x-auth-token'));
        }
        this.msgDialogoLoading = this.msgDialogoLoadingOrg;
        return r;
      })).pipe(
        catchError(error => { this.spinner.hide(); return this.handleError(error); })
      );;
  }

  private getRequestLogin(ccompania: number, usuario: string, password: string, transaccion: string) {
    // perfil^idioma^ipaddress
    const c: string = '^1^ES^' + this.ipreal + '^2^' + transaccion;
    const rqLogin = new Object();
    rqLogin['c'] = c;
    rqLogin['cc'] = ccompania;
    rqLogin['u'] = usuario;
    rqLogin['p'] = password;
    rqLogin['vl'] = '0'; // valida login
    rqLogin['angular'] = true;
    return rqLogin;
  }

  private getCabecera(request: any, tabindexreq: any = null): string {
    this.consultarIpLocal();
    //Se Valida si tiene la radicacion para enviarle los datos necesation para el keycloak
    const cabeceraKeycloak = this.obtenerDatosKeycloak();
    // Obtiene c desde web
    let r: string = sessionStorage.getItem('c');
    if (this.estaVacio(r)) {
      r = 0 + '^' + 'ES';
    }
    // Obtiene c cuando es movil
    if (this.config.ismovil) {
      r = JSON.parse(JSON.stringify(this.c));
    }
    if (request.hasOwnProperty('cmodulo') && request.cmodulo !== undefined) {
      r = r + '^' + this.ipreal + '^' + request.cmodulo + '^' + request.ctransaccion + cabeceraKeycloak;
    } else {
      let tabindex = Number(sessionStorage.getItem('tabindexactual'));
      if (tabindexreq !== null && tabindexreq !== undefined) {
        tabindex = tabindexreq;
      }
      const tabid = 'tab' + (tabindex + 1);
      const tabStorageItem = JSON.parse(sessionStorage.getItem(tabid));
      if (!this.estaVacio(tabStorageItem)) {
        r = r + '^' + this.ipreal + '^' + tabStorageItem.m + '^' + tabStorageItem.t + cabeceraKeycloak;
      } else {
        r = r + '^' + this.ipreal + '^' + '^' + cabeceraKeycloak;
      }
    }
    return r;
  }

  private getCabeceraNoLogin(request: any): string {
    this.consultarIpLocal();
    if (request.cmodulo === null || request.cmodulo === undefined || request.ctransaccion === null || request.ctransaccion === undefined) {
      this.msgs = [];
      this.msgs.push({ id: uuidv4(), severity: 'error', summary: 'CÓDIGO DE MÓDULO Y TRANSACCIÓN REQUERIDO' });
      this.mostrarMensaje(null, false, this.msgs);
    }
    const cia = '1';
    let cusuario = request.cusuario;
    if (this.estaVacio(cusuario) && !this.estaVacio(this.mradicacion)) {
      cusuario = this.mradicacion.cusuario;
    }
    if (this.estaVacio(cusuario)) {
      cusuario = 'ADMIN';
    }
    //keycloak
    const cabeceraKeycloak = this.obtenerDatosKeycloak();
    // perfil^idioma^ipaddress
    const c: string = '^1^ES^' + this.ipreal + '^' + request.cmodulo + '^' + request.ctransaccion + cabeceraKeycloak;

    return c;
  }

  async logout(reload = false): Promise<boolean> {
    this.spinner.show();

    const rqLogin: any = {};
    let usuario: any = null;

    if (this.estaVacio(this.mradicacion) || this.estaVacio(this.mradicacion.cusuario)) {
      let r: any = null;
      try {
        r = JSON.parse(this.desencriptar(localStorage.getItem('mradicacion')));
      } catch (error) { }
      usuario = !this.estaVacio(r) ? r.cu : null;
    } else {
      usuario = this.mradicacion.cusuario;
    }

    if (this.estaVacio(usuario)) {
      this.spinner.hide();
      this.encerarCredencialesLogin();
      if (reload) {
        location.reload();
      }
      return true;
    }

    rqLogin['logoutuser'] = true;
    rqLogin['valida-usuario-login'] = false;
    rqLogin['cmodulo'] = '2';
    rqLogin['ctransaccion'] = '1001';
    rqLogin['login'] = false;
    rqLogin['cusuario'] = usuario;

    let rq = JSON.stringify(rqLogin);
    if (this.config.encriptar) {
      rq = this.encriptar(rq);
    }

    let headers = new HttpHeaders();
    headers = headers.set('Content-Type', 'application/json');

    try {
      const resp = await firstValueFrom(this.ejecutarRestMantenimiento(rqLogin, { tabindex: 0, baseurl: '' }));
      this.spinner.hide();
      this.encerarCredencialesLogin();
      this.encerarTimers();
      if (reload) {
        location.reload();
      }
      return true;
    } catch (error) {
      this.spinner.hide();
      this.manejoError(null, error);
      return false;
    }
  }

  public encerarCredencialesLogin() {
    localStorage.removeItem('jwt');
    localStorage.clear();
    sessionStorage.clear();
  }

  // Metodo que inicializa los datos cuando un usuario se autentica exitosamente
  actualizarRadicacion(mradicacion: any): void {
    if (this.config.ismovil && !this.estaVacio(this.storage)) {
      this.storage.set('mradicacion', JSON.stringify(mradicacion));
    }
    // ccompania: number, csucursal: number, cagencia: number, cusuario: string, ccanal: string, ncompania: string, ts = 30
    this.mradicacion = new Radicacion();
    this.mradicacion = mradicacion;
    this.mradicacion.ccompania = mradicacion.cc;
    this.mradicacion.csucursal = mradicacion.cs;
    this.mradicacion.cagencia = mradicacion.cag;
    this.mradicacion.cusuario = mradicacion.cu;
    this.mradicacion.ccanal = mradicacion.cca;
    this.mradicacion.ncompania = mradicacion.nc;
    this.mradicacion.ts = mradicacion.ts === undefined ? 30 : mradicacion.ts;
    this.mradicacion.nsucursal = mradicacion.ns;
    this.mradicacion.nagencia = mradicacion.age;
    this.mradicacion.np = mradicacion.np;
    this.mradicacion.ftrabajo = mradicacion.ftrabajo;
    this.mradicacion.fcontable = mradicacion.fcontable;
    this.mradicacion.host_imp_slip = mradicacion.imp_slip;
    this.mradicacion.host_imp_recibo = mradicacion.imp_recibo;
    this.mradicacion.avatar = mradicacion.avatar;
    this.mradicacion.clientezima = mradicacion?.cz;
  }


  // OTROS ********************************************************
  public llenarMensaje(tabid, resp: any, params?: { limpiamsg?: boolean, muestraexito?: boolean, msgexito?: string }) {
    //Al ser un metodo generico solo se debe crear variables temporales para que se presente y las variables globales se mantengan
    let msgsFinales: Message[] = [];
    if (this.estaVacio(params)) {
      params = { muestraexito: true, limpiamsg: true };
    }

    if (this.estaVacio(params?.muestraexito)) {
      params.muestraexito = true;
    }

    if (this.estaVacio(params?.limpiamsg)) {
      params.limpiamsg = true;
    }

    if (this.estaVacio(params?.msgexito)) {
      params.msgexito = 'TRANSACCIÓN FINALIZADA CORRECTAMENTE';
    }

    if (params?.limpiamsg) {
      this.msgs = [];
    }
    if (resp.cod === 'OK') {
      if (!this.estaVacio(resp.msgusu)) {
        msgsFinales.push({ id: uuidv4(), severity: 'success', summary: resp.msgusu });
        this.mostrarAlertaMovil('success', resp.msgusu);
      } else if (params?.muestraexito) {
        const mensaje = params.msgexito;
        msgsFinales.push({ id: uuidv4(), severity: 'success', summary: mensaje });
        this.mostrarAlertaMovil('success', mensaje);
      } else if (!params?.muestraexito) {
        this.msgs = [];
      }
    } else if (resp.cod === 'F-000' || resp.cod === 'BGEN-021' || resp.cod === 'SEG-031' || resp.cod === 'SEG-043') {
      let msg = '';
      msg = resp.msgusu !== undefined ? msg = msg + resp.msgusu : msg + '';
      msgsFinales.push({ id: uuidv4(), severity: 'error', summary: msg });
      this.mostrarAlertaMovil('error', msg);
      this.logout();
      this.alertService.mostrarAlerta(msg, false, true);
    } else if (resp.cod === '000') {
      let msg = '';
      msg = resp.msgusu !== undefined ? msg = msg + resp.msgusu : msg + '';
      msgsFinales.push({ id: uuidv4(), severity: 'warn', summary: msg });
      this.mostrarAlertaMovil('warn', msg);
    } else {
      let msg = '';
      let severity = resp.severity;
      if (this.estaVacio(severity)) {
        severity = 'error';
      }
      msg = resp.cod !== undefined ? msg = msg + resp.cod.startsWith('javax') ? '' : resp.cod + ' ' : msg + ' ';
      msg = resp.msgusu !== undefined ? msg = msg + resp.msgusu : msg + '';
      msgsFinales.push({ id: uuidv4(), severity, summary: msg });
      this.mostrarAlertaMovil(severity, msg);
    }

    //Se debe enviar los mensajes cuando haya, para no perder los anteriores
    if (msgsFinales.length > 0) {
      setTimeout(() => {
        const isLov = this.isDetectarDialogoAbierto();
        console.log('isLov', isLov);
        if (tabid === null || tabid === undefined) {
          this.mostrarMensaje(null, isLov, msgsFinales);
        } else {
          this.mostrarMensaje(tabid, isLov, msgsFinales);
        }
      }, 400);
    }
  }

  /**Fija mensaje de respuesta resultado de ejecucion de una peticion al core. */
  public manejoError(tabid, resp: any) {
    let mensaje = resp;
    if (!this.estaVacio(resp?.message)) {
      mensaje = resp?.message;
    }
    if (resp === 'Unknown Error' || resp === 'Gateway Timeout' || resp.name !== undefined && resp.name !== null && resp.name === 'HttpErrorResponse') {
      mensaje = 'ERROR DE CONEXIÓN CON EL SERVIDOR';
    }
    this.msgs = [];
    this.msgs.push({ id: uuidv4(), severity: 'error', summary: mensaje });

    if (tabid === null || tabid === undefined) {
      this.alertService.mostrarMensaje(this.msgs);
    } else {
      this.alertService.mostrarMensajeTabs(tabid, this.msgs);
    }
    this.mostrarAlertaMovil('Error', mensaje);
  }

  public mostrarAlertaMovil(titulo, mensaje) {
    if (!this.config.ismovil) {
      return;
    }
    this.alertCtrl.create({
      header: titulo.charAt(0).toUpperCase() + titulo.slice(1),
      message: mensaje
    }).then(alert => alert.present());
  }

  public async mostrarLoadingMovil() {
    if (!this.config.ismovil) {
      return;
    }
    const loader = await this.loadingCtrl.create({
      message: 'Por favor espere...',
      duration: 1000
    });
    await loader.present();
    return loader;
  }

  /**Fija mensaje de respuesta resultado de ejecucion de una peticion al core. */
  public mostrarMensaje(tabid, isLov, msgs: Message[], persistirmsg = false, acumular = false) {
    let msgsFinales: Message[] = [];
    if (!acumular) {
      msgsFinales = msgs;
    } else {
      msgsFinales = this.msgs = this.msgs.concat(msgs);
    }
    if (isLov) {
      this.alertService.mostrarMensajeDialog(msgsFinales, persistirmsg);
    } else if (tabid === null || tabid === undefined) {
      this.alertService.mostrarMensaje(msgsFinales, persistirmsg);
    } else {
      this.alertService.mostrarMensajeTabs(tabid, msgsFinales, persistirmsg);
    }
    if (!this.estaVacio(msgsFinales) && msgsFinales.length > 0) {
      this.mostrarAlertaMovil('Mensaje', msgs[0].summary);
    }
  }

  public estaVacio(obj: any, valattr = false): boolean {
    if (obj === undefined || obj === null || obj === '' || (typeof obj === 'object' && !(obj instanceof Date) && Object.keys(obj).length === 0) || obj.length <= 0) {
      return true;
    }
    let estavacio = true;
    if (valattr) {
      const l = this.obtenerListaFromObjeto(obj);
      for (let i = 0; i < l.length; i++) {
        const item = l[i];
        if (!this.estaVacio(item)) {
          estavacio = false;
          break;
        }
      }
    } else {
      estavacio = false;
    }
    return estavacio;
  }

  obtenerListaFromObjeto(obj) {
    return Object.keys(obj).map(key => {
      return obj[key];
    });
  }


  // LOGICA PARA EL TIMMER DE SESION
  public iniciarAlertTimer() {
    if (this.config.ismovil) {
      return;
    }
    if (this.estaVacio(this.mradicacion)) {
      return;
    }
    this.pararConteo();
    // Alertar un minuto antes, por eso se disminuye un minuto al ts
    if (!this.estaVacio(this.mradicacion.ts)) {
      const tiemposession = (this.mradicacion.ts - 1) * 60 * 1000;
      clearTimeout(this.alertTimer);
      this.alertTimer = setTimeout(() => {
        this.alertarSesion();
      }, tiemposession);
    }
  }

  public alertarSesion() {
    this.countTimer = this.TIME;
    const msg = 'SESIÓN PRÓXIMA A CADUCAR';
    this.msgs = [];
    this.msgs.push({ id: uuidv4(), severity: 'error', summary: msg });
    this.alertService.mostrarAlerta(msg, false, false, true);
    this.iniciarConteo();
  }

  public iniciarConteo() {
    if (!this.timer_is_on) {
      this.timer_is_on = 1;
      this.cuentaRegresiva();
    }
  }

  public cuentaRegresiva() {
    if (this.countTimer === 0) {
      this.pararConteo();
      this.logout(true);
      return;
    }
    this.countTimer = this.countTimer - 1;
    this.processTimer = setTimeout(() => {
      this.cuentaRegresiva();
    }, 1000);
  }

  public pararConteo() {
    this.encerarTimers();
    this.timer_is_on = 0;
  }
  public encerarTimers() {
    clearTimeout(this.alertTimer);
    clearTimeout(this.processTimer);
  }
  // FIN LOGICA PARA EL TIMMER DE SESION


  encriptar(rq: string): string {
    // rq = unescape(encodeURIComponent(rq));
    const encrypted: any = CryptoJS.AES.encrypt(rq, this.k, {
      iv: this.v,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7
    });

    const encryptedText = encrypted.ciphertext.toString(CryptoJS.enc.Base64);
    return encryptedText;
  }

  desencriptar(resp: any): any {
    let decryptedText: any = null;
    try {
      const decrypted = CryptoJS.AES.decrypt(resp, this.k, {
        iv: this.v,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7
      });
      decryptedText = decrypted.toString(CryptoJS.enc.Utf8);
      // decryptedText = this.hex2s(dep);
    } catch (error) {

    }

    // decrypted_text = decodeURIComponent(escape(decrypted_text));
    return decryptedText;
  }

  hex2s(hex) {
    let str = '';
    for (let i = 0; i < hex.length; i += 2) {
      str += String.fromCharCode(parseInt(hex.substr(i, 2), 16));
    }
    return str;
  }

  private isDetectarDialogoAbierto() {
    const ldialogossearch = $(document).find("p-dialog .p-dialog-mask");
    const ldialogos = [];
    for (const dialogo of ldialogossearch) {
      if (!this.estaVacio(dialogo.firstElementChild)) {
        ldialogos.push(dialogo);
      }
    }

    const ldialogos2search = $(document).find(".p-dialog");
    for (const dialogo of ldialogos2search) {
      if (!this.estaVacio(dialogo.firstElementChild)) {
        ldialogos.push(dialogo);
      }
    }

    let lovabierto = false;
    if (ldialogos.length > 0) {
      lovabierto = true;
    }

    for (const dialogo of ldialogos) {
      const dialogBpm = dialogo.className.includes('dialog-bpm-finaliza-tarea');
      if (dialogBpm) {
        lovabierto = false;
        break;
      }
      const dialogLoading = dialogo.className.includes('dialog-loading');
      if (dialogLoading) {
        lovabierto = false;
        break;
      }
    }
    return lovabierto;
  }

  obtenerDatosKeycloak(): string {
    if (this.config.useKeycloak) {
      if (this.estaVacio(this.mradicacion)) {
        let r: any = null;
        try {
          r = JSON.parse(this.desencriptar(localStorage.getItem('mradicacion')));
        } catch (error) { }
        if (!this.estaVacio(r)) {
          return `^${r.cc}^${r.cu}^${r.cs}^${r.cag}`;
        }
      } else {
        return `^${this.mradicacion.ccompania}^${this.mradicacion.cusuario}^${this.mradicacion.csucursal}^${this.mradicacion.cagencia}`;
      }
    }
    return '';
  }

  ejecutarRestMantenimientoFile(file: File | Blob, rqMan: any, params: { tabindex: number; baseurl?: string | null | undefined; absoluteurl?: string | null | undefined; mostrarSpinner?: boolean; }) {
    if (this.estaVacio(params)) {
      params = { tabindex: 0, baseurl: null, absoluteurl: null, mostrarSpinner: true };
    }

    params.mostrarSpinner ??= true;

    // Prepara FormData
    const formData = new FormData();
    // Añade el archivo al FormData
    formData.append('doc', file);

    this.iniciarAlertTimer();

    const login = (rqMan.login === null || rqMan.login === undefined) ? true : rqMan.login;
    if (rqMan && !login) {
      rqMan.c = this.getCabeceraNoLogin(rqMan);
    } else {
      rqMan.c = this.getCabecera(rqMan, params.tabindex);
    }

    let withCredentialsc = true;
    if (this.config.ismovil) {
      rqMan.s = this.device.uuid || this.serialprueba;
      withCredentialsc = false;
    }

    let rq = JSON.stringify(rqMan, this.dateString);
    if (this.config.encriptar) {
      rq = this.encriptar(rq);
    }

    let headersc = new HttpHeaders();
    //headersc = headersc.set('Content-Type', 'application/json');

    if (this.config.ismovil) {
      this.loadingCtrl.present();
    }

    if (params.mostrarSpinner) {
      this.spinner.show();
    }
    let url = this.urlMantener;
    if (!this.estaVacio(params.baseurl)) {
      url = params.baseurl + '/mantener';
    }
    if (!this.estaVacio(params.absoluteurl)) {
      url = String(params.absoluteurl);
    }

    // Convierte rqMan a JSON y añade al FormData
    const rqManString = JSON.stringify(rqMan, this.dateString);
    formData.append('rqMan', rqManString);

    let newUrl = url + "/documento";
    return this.http.post(newUrl, formData, { observe: 'response', headers: headersc, responseType: 'text' })
      .pipe(map(resp => {
        if (params.mostrarSpinner) {
          this.spinner.hide();
        }
        const respbody = resp.body;
        if (this.config.encriptar) {
          // respbody = this.desencriptar(respbody);
        }
        const r = JSON.parse(respbody, this.dateParser);
        if (resp.headers.get(this.config.ccanal + '-x-auth-token') != null && resp.headers.get(this.config.ccanal + '-x-auth-token') !== '') {
          localStorage.setItem('jwt', resp.headers.get(this.config.ccanal + '-x-auth-token'));
        }
        if (this.config.ismovil) {
          this.loadingCtrl.dismiss();
        }
        this.msgDialogoLoading = this.msgDialogoLoadingOrg;
        return r;
      })).pipe(
        catchError(error => { this.spinner.hide(); return this.handleError(error); })
      );
  }

  showSpinner() {
    this.spinner.show();
  }

  hideSpinner() {
    this.spinner.hide();
  }

}
