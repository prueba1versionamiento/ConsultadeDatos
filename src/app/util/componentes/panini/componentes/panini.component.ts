import { Component, OnInit, OnDestroy, Input, ViewChild, ViewEncapsulation, ElementRef, Output, EventEmitter, HostListener } from '@angular/core';
import { PaniniService } from '../../../servicios/panini.service';
import { HttpHeaders } from '@angular/common/http';
import { NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import { ConfirmationService } from 'primeng/api';
import { MenuItem } from 'primeng/api';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { SharedModule } from '@cima/util/shared/shared.module';
import { StepsModule } from 'primeng/steps';
import { InputMaskModule } from 'primeng/inputmask';

@Component({
  selector: 'app-panini',
  templateUrl: './panini.component.html',
  styles: [`
        .ui-steps .ui-steps-item {
            width: 20%;
        }
    `],
  encapsulation: ViewEncapsulation.None,
  standalone: true,
  imports: [SharedModule, StepsModule, InputMaskModule],
})
export class PaniniComponent extends BaseComponent implements OnInit, OnDestroy {

  @ViewChild('formDialogo', { static: false }) formDialogo: NgForm;

  @ViewChild('btncapturar', { static: false })
  btncapturar: ElementRef;

  @ViewChild('btniniproceso', { static: false })
  btniniproceso: ElementRef;

  @ViewChild('btndetener', { static: false })
  btndetener: ElementRef;

  @ViewChild('btnconfirmardatos', { static: false })
  btnconfirmardatos: ElementRef;

  @ViewChild('btnevaluacion', { static: false })
  btnevaluacion: ElementRef;

  @ViewChild('btnpagar', { static: false })
  btnpagar: ElementRef;

  @ViewChild('btnverificarfirmas', { static: false })
  btnverificarfirmas: ElementRef;

  @ViewChild('tblcheques', { static: false }) tblcheques: ElementRef;

  @Input()
  public multiCheques = false;

  @Input()
  public numCheques = null;

  @Input()
  public nCheqIndefinido = false;

  @Input()
  public maxFirmas = 2;

  @Output()
  eventoIniciaProceso = new EventEmitter();

  @Output()
  eventoPagar = new EventEmitter();

  public prendido = false;

  public unido = false;

  public giro = false;

  public lado = false;

  public classUnido = 'ui-g-12 ui-g-nopad';

  public classSeparado = 'ui-g-12 ui-md-6 ui-g-nopad';

  public classCheque = null;

  private infoCheques: any = {};

  public chequeSeleccionado: any = {};

  public listaCheques: any = [];

  public listaChequesIniciado: any = [];

  public liberarDetenerDocs = false;

  public mostrarDialogMultiCheque = false;

  public mostrarDialogFirmantes = false;

  public mostrarDialogMensajes = false;

  public mensajeValidacion = null;

  public lpasospago: MenuItem[];

  public montoTotal = 0;

  public datosFirmas: any = {};

  public datosVerificaFirmas: any = {};

  public lfirmantesSeleccionados = [];

  private idrelacionado = null;

  private fechaLote = null;

  public procederpago = false;

  /*
   * Coodigo de accion
   *
   * 0 -> Captura cheques
   * 1 -> Modificar datos
   * 2 -> Evaluacion
   * 3 -> Verificacion manual
   * 4 -> Pagar
   */
  public pasoactualpago = 0;

  @HostListener('window:keydown', ['$event'])
  eventoTeclaPressDown(e: KeyboardEvent) {
    let k = null;
    if (e.which) {
      k = e.which;
    } else if (e.keyCode) {
      k = e.keyCode;
    }

    // ALT
    if (e.altKey && (k === 37 || k === 39)) {
      e.preventDefault();
      return false;
    }
    if (e.altKey && (k === 115)) {
      e.preventDefault();
      return false;
    }
    if (e.altKey) {
      return false;
    }
    // permitir altgr
    if (e.ctrlKey && e.altKey) {
      return true;
    }
    // CTRL
    // Control para permitir: ctrl+c  67, ctrl+v  86, ctrl+x  88, ctrl+p  80, ctrl+a  65, ctrl+y  89, ctrl+z  90
    if (e.ctrlKey === true && (k === 65 || k === 67 || k === 80 || k === 86 || k === 88 || k === 89 || k === 90)) {
      return true;
    }
    if (e.ctrlKey === true && k === 99) { return true; }
    if (e.ctrlKey === true && k === 118) { return true; }
    if (e.ctrlKey === true && k === 120) { return true; }
    if (e.ctrlKey && k === 84) {
      e.stopPropagation();
      e.preventDefault();
      return false;
    }
    if (e.ctrlKey) {
      e.stopPropagation();
      e.preventDefault();
      return false;
    }
    // f2-113,  f3-114, f6-117, f11-122, f12-123
    if (k >= 112 && k <= 123) {
      e.stopPropagation();
      e.preventDefault();
      return false;
    }
    return true;
  }

  @HostListener('window:keyup', ['$event'])
  eventoTecla(e: KeyboardEvent) {
    let k = null;
    if (e.which) {
      k = e.which;
    } else if (e.keyCode) {
      k = e.keyCode;
    }

    // ALT
    if (e.altKey && (k === 37 || k === 39)) {
      e.preventDefault();
      return false;
    }
    if (e.altKey && (k === 115)) {
      e.preventDefault();
      return false;
    }
    if (e.altKey) {
      return false;
    }
    // permitir altgr
    if (e.ctrlKey && e.altKey) {
      return true;
    }
    // CTRL
    // Control para permitir: ctrl+c  67, ctrl+v  86, ctrl+x  88, ctrl+p  80, ctrl+a  65, ctrl+y  89, ctrl+z  90
    if (e.ctrlKey === true && (k === 65 || k === 67 || k === 80 || k === 86 || k === 88 || k === 89 || k === 90)) {
      return true;
    }
    if (e.ctrlKey === true && k === 99) { return true; }
    if (e.ctrlKey === true && k === 118) { return true; }
    if (e.ctrlKey === true && k === 120) { return true; }
    if (e.ctrlKey && k === 84) {
      e.preventDefault();
      return false;
    }
    ///////////////////////////


    if (e.code === 'Enter') {
      if (this.pasoactualpago === 0) {
        if (this.btniniproceso.nativeElement.style.display === 'inline-block') {
          this.accionIniciarProceso();
        } else {
          this.accionEscanear();
        }
      } else if (this.pasoactualpago === 1) {
        this.accionConfirmarDatos();
      } else if (this.pasoactualpago === 4) {
        this.accionPagar();
      }
    }
    if (e.code === 'Escape') {
      if (this.pasoactualpago === 0) {
        this.liberarDetenerDocs = true;
      }
    }

    if (e.ctrlKey === true && k === 49) {
      this.accionVerificarFirmas();
      return false;
    }
    if (e.ctrlKey === true && k === 50) {
      this.accionVerificarFirmasRechazo();
      return false;
    }
    if (e.ctrlKey === true && k === 51) {
      this.accionVerificarFirmasCerrar();
      return false;
    }

    if (!e.ctrlKey) {
      // F1
      if (k === 112) {
        return false;
      }
      // F2
      if (k === 113) {
        return false;
      }
      // F3
      if (k === 114) {
        if (this.unido) {
          this.separarCheque();
        } else {
          this.unirCheque();
        }
        return false;
      }
      // F6
      if (k === 117) {
        if (this.unido) {
          this.girarCheque();
        }
        return false;
      }
    }

    ///////////////////////////
    if (e.ctrlKey) {
      e.stopPropagation();
      e.preventDefault();
      return false;
    }
    // f2-113,  f3-114, f6-117, f11-122, f12-123
    if (k >= 112 && k <= 123) {
      e.stopPropagation();
      e.preventDefault();
      return false;
    }
    return true;
    ///////////////////////////
  }

  constructor(router: Router, appService: AppService, private alertService: AlertService, private confirmationService: ConfirmationService, public paniniService: PaniniService) {
    super(router, appService, 'ABSTRACT', 'PANINI', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    this.editable = true;
    if (!this.multiCheques) {
      this.numCheques = 1;
    }
    this.fechaLote = this.fechaToInteger(this.fechaactual);
    this.classCheque = this.classSeparado;
    this.accionEncender();

    this.lpasospago = [
      { label: 'Capturar' },
      { label: 'Modificar datos' },
      { label: 'Evaluación' },
      { label: 'Verificación manual' },
      { label: 'Pagar' }
    ];

    this.btniniproceso.nativeElement.style.display = 'none';
    this.btnconfirmardatos.nativeElement.style.display = 'none';
    this.btnevaluacion.nativeElement.style.display = 'none';
    this.btnpagar.nativeElement.style.display = 'none';
  }

  ngOnDestroy() {
    this.liberarDetenerDocs = true;
  }

  /**Maneja errores rest. */
  manejaError(accionCode, error) {
    if (accionCode !== 'C-001') {
      this.paniniService.msgDialogoLoading = this.paniniService.msgDialogoLoadingOrg;
    }

    if (error.status) {
      if (error.status === 510) {
        if (accionCode === 'P-003') {
          this.mostrarMensajeError('DISPOSITIVO YA APAGADO, O ESTÁ OCUPADO POR OTRA CONEXIÓN');
        } else {
          this.mostrarMensajeError('DISPOSITIVO OCUPADO POR OTRA CONEXIÓN');
        }
      } else if (error.status === 513) {
        this.mostrarMensajeError('DISPOSITIVO NO CONECTADO');
      } else {
        this.mostrarMensajeError(error.statusText);
      }
    } else {
      this.mostrarMensajeError(error.statusText);
    }
  }

  panConfigurar(): void {
    let headers = new HttpHeaders();
    headers = headers.set('Content-Type', 'application/x-www-form-urlencoded');
    headers = headers.set('AppInstId', this.paniniService.appinstid);

    let params = '<?xml version="1.0" encoding="UTF-8"?><ScanningConfiguration><DeviceParameters><MICR><Enabled>TRUE</Enabled><Font>AUTO</Font></MICR>';
    // tslint:disable-next-line:max-line-length
    params += '<Imaging><Checks><FrontImage1><Enabled>TRUE</Enabled><Format>JPEG</Format><Resolution>100</Resolution> <Threshold>75</Threshold><Paging>Single</Paging> <ColorDepth>256</ColorDepth> </FrontImage1><RearImage1><Enabled>TRUE</Enabled><Format>JPEG</Format><Resolution>100</Resolution><Threshold>75</Threshold></RearImage1><FrontImage2><Enabled>TRUE</Enabled><Format>GIV</Format><Resolution>200</Resolution> <Threshold>5</Threshold><Paging>Single</Paging> <ColorDepth>256</ColorDepth>  </FrontImage2><RearImage2><Enabled>TRUE</Enabled><Format>GIV</Format><Resolution>200</Resolution> <Threshold>5</Threshold><Paging>Single</Paging> <ColorDepth>256</ColorDepth> </RearImage2></Checks></Imaging>';
    params += '</DeviceParameters></ScanningConfiguration>';

    this.paniniService.ejecutarRestPaniniPost(this.paniniService.apiMethods.configurar.path, params, headers).subscribe(
      resp => {
        return resp;
      },
      error => {
        this.manejaError(this.paniniService.apiMethods.configurar.code, error);
      }
    );
  }

  panObtenerEstadoEquipo() {
    let headers = new HttpHeaders();
    headers = headers.set('AppInstId', this.paniniService.appinstid);

    this.paniniService.msgDialogoLoading = this.paniniService.apiMethods.obtenerEstadoEquipo.action;
    return this.paniniService.ejecutarRestPaniniGet(this.paniniService.apiMethods.obtenerEstadoEquipo.path, null, headers);
  }

  panEncender(): void {
    let headers = new HttpHeaders();
    headers = headers.set('AppInstId', this.paniniService.appinstid);

    this.paniniService.msgDialogoLoading = this.paniniService.apiMethods.encender.action;
    this.paniniService.ejecutarRestPaniniGet(this.paniniService.apiMethods.encender.path, null, headers).subscribe(
      resp => {
        this.prendido = true;
        this.mostrarMensajeInfo('DISPOSITIVO ENCENDIDO');
        this.panConfigurar();
      },
      error => {
        this.prendido = false;
        this.manejaError(this.paniniService.apiMethods.encender.code, error);
      }
    );
  }

  panApagar(): void {
    let headers = new HttpHeaders();
    headers = headers.set('AppInstId', this.paniniService.appinstid);

    this.paniniService.msgDialogoLoading = this.paniniService.apiMethods.apagar.action;
    this.paniniService.ejecutarRestPaniniGet(this.paniniService.apiMethods.apagar.path, null, headers).subscribe(
      resp => {
        this.prendido = false;
        this.mostrarMensajeInfo('DISPOSITIVO APAGADO');
      },
      error => {
        this.prendido = true;
        this.manejaError(this.paniniService.apiMethods.apagar.code, error);
      }
    );
  }

  panEscanear(): void {
    // Cuando es multicheques se cierra el dialogo
    this.mostrarDialogMultiCheque = false;

    let headers = new HttpHeaders();
    headers = headers.set('AppInstId', this.paniniService.appinstid);

    this.infoCheques = {};

    this.paniniService.msgDialogoLoading = this.paniniService.apiMethods.escanear.action;
    this.paniniService.ejecutarRestPaniniGet(this.paniniService.apiMethods.escanear.path, null, headers).subscribe(
      resp => {
        this.panControlarDocs();
      },
      error => {
        this.manejaError(this.paniniService.apiMethods.escanear.code, error);
      }
    );
  }

  panLiberar(): void {
    let headers = new HttpHeaders();
    headers = headers.set('AppInstId', this.paniniService.appinstid);

    const params = 'POCKET=1';

    this.paniniService.msgDialogoLoading = this.paniniService.apiMethods.liberar.action;
    this.paniniService.ejecutarRestPaniniPost(this.paniniService.apiMethods.liberar.path, params, headers).subscribe(
      resp => {
        this.liberarDetenerDocs = true;
      },
      error => {
        this.manejaError(this.paniniService.apiMethods.liberar.code, error);
      }
    );
  }

  panDetener() {
    let headers = new HttpHeaders();
    headers = headers.set('AppInstId', this.paniniService.appinstid);

    this.paniniService.msgDialogoLoading = this.paniniService.apiMethods.detener.action;
    return this.paniniService.ejecutarRestPaniniGet(this.paniniService.apiMethods.detener.path, null, headers);
  }

  panControlarDocs(): void {
    let headers = new HttpHeaders();
    headers = headers.set('AppInstId', this.paniniService.appinstid);

    this.paniniService.msgDialogoLoading = 'Capturando documentos...';
    this.paniniService.ejecutarRestPaniniGet(this.paniniService.apiMethods.obtenerDocs.path, null, headers, null, false).subscribe(
      resp => {
        const parser = new DOMParser();
        const xmlDocs = parser.parseFromString(resp.toString(), 'text/xml');
        const numDocs = xmlDocs.getElementsByTagName('Document').length;

        if (this.liberarDetenerDocs || (this.numCheques != null && numDocs >= this.numCheques)) {
          if (this.numCheques != null && numDocs >= this.numCheques) {
            this.accionDetenerCapturar();
          } else {
            this.accionDetener();
          }
        } else {
          setTimeout(() => {
            this.panControlarDocs();
          }, 1000);
        }
      },
      error => {
        this.manejaError('C-001', error);
      }
    );
  }

  panObtenerDocs(): void {
    let headers = new HttpHeaders();
    headers = headers.set('AppInstId', this.paniniService.appinstid);

    this.paniniService.msgDialogoLoading = this.paniniService.apiMethods.obtenerDocs.action;
    this.paniniService.ejecutarRestPaniniGet(this.paniniService.apiMethods.obtenerDocs.path, null, headers).subscribe(
      resp => {
        const parser = new DOMParser();
        const xmlDocs = parser.parseFromString(resp.toString(), 'text/xml');

        let numDocs = xmlDocs.getElementsByTagName('Document').length;
        const docs = xmlDocs.getElementsByTagName('Document');

        if (this.numCheques == null) {
          this.numCheques = numDocs;
        } else if (numDocs > this.numCheques) {
          numDocs = this.numCheques;
        }

        let limgdata = [];
        for (let i = 0; i < numDocs; i++) {
          const docid = docs[i].getElementsByTagName('ID')[0].childNodes[0].nodeValue;
          let micr = docs[i].getElementsByTagName('MICR')[0].childNodes[0].nodeValue;
          micr = micr.trim();

          const resMic = micr.split('>');
          let NoChequeMicValor = null;
          let NoChequeMic = null;
          if (resMic[0] != null) {
            NoChequeMicValor = resMic[0].substr(1, 6);
            NoChequeMic = this.validarNoCheque(NoChequeMicValor);
          }

          const noBanMicValor = resMic[1];
          const noBanMic = this.validaNoBanco(noBanMicValor);
          let cuentaMicvalor = null;
          let cuentaMic = '0000000000';
          let pinMicValor = null;
          let pinMic = '0000';
          if (resMic[2] != null) {
            cuentaMicvalor = resMic[2].trim().split(':');
            cuentaMic = this.validarCuenta(cuentaMicvalor[0].trim());
            if (cuentaMicvalor[1] != null) {
              pinMicValor = cuentaMicvalor[1].trim().substr(11, 4);
              pinMic = this.validarPin(pinMicValor);
            }
          }
          this.infoCheques[docid] = { 'docid': docid };
          this.infoCheques[docid]['micr'] = micr;
          this.infoCheques[docid]['numcheque'] = NoChequeMic;
          this.infoCheques[docid]['numbanco'] = noBanMic;
          this.infoCheques[docid]['numcta'] = cuentaMic;
          this.infoCheques[docid]['monto'] = 0;
          this.infoCheques[docid]['numpin'] = pinMic;

          // .jpg
          const frontImage1url = docs[i].getElementsByTagName('FrontImage1')[0].childNodes[0].nodeValue;
          const rearImage1url = docs[i].getElementsByTagName('RearImage1')[0].childNodes[0].nodeValue;
          // .tif
          const frontImage2url = docs[i].getElementsByTagName('FrontImage2')[0].childNodes[0].nodeValue;
          const rearImage2url = docs[i].getElementsByTagName('RearImage2')[0].childNodes[0].nodeValue;

          limgdata.push({ 'docid': docid, 'anv1url': frontImage1url, 'rev1url': rearImage1url, 'anv2url': frontImage2url, 'rev2url': rearImage2url });
        }

        this.listaCheques = this.obtenerLista();

        limgdata = limgdata.reverse();
        this.panObtenerImagenes(limgdata, xmlDocs);
      },
      error => {
        this.manejaError(this.paniniService.apiMethods.obtenerDocs.code, error);
      }
    );
  }

  panEliminarDocs(): void {
    let headers = new HttpHeaders();
    headers = headers.set('AppInstId', this.paniniService.appinstid);

    this.paniniService.msgDialogoLoading = this.paniniService.apiMethods.obtenerDocs.action;
    this.paniniService.ejecutarRestPaniniGet(this.paniniService.apiMethods.obtenerDocs.path, null, headers).subscribe(
      resp => {
        const parser = new DOMParser();
        const xmlDocs = parser.parseFromString(resp.toString(), 'text/xml');
        const numDocs = xmlDocs.getElementsByTagName('Document').length;
        const docs = xmlDocs.getElementsByTagName('Document');

        for (let i = 0; i < numDocs; i++) {
          const docid = docs[i].getElementsByTagName('ID')[0].childNodes[0].nodeValue;
          this.panEliminarDoc(docid);
        }
      },
      error => {
        this.manejaError(this.paniniService.apiMethods.obtenerDocs.code, error);
      }
    );
  }

  panEliminarDoc(docId): void {
    let headers = new HttpHeaders();
    headers = headers.set('AppInstId', this.paniniService.appinstid);
    const params = 'DOCID=' + docId;

    this.paniniService.msgDialogoLoading = this.paniniService.apiMethods.removerDoc.action;
    this.paniniService.ejecutarRestPaniniPost(this.paniniService.apiMethods.removerDoc.path, params, headers).subscribe(
      resp => {
        return resp;
      },
      error => {
        this.manejaError(this.paniniService.apiMethods.removerDoc.code, error);
      }
    );
  }

  panObtenerImagenes(limgdata: Array<any>, xmlDocs: any) {
    if (limgdata.length <= 0) {
      this.chequeSeleccionado = this.listaCheques[0];
      this.accionIniciarProceso();
      this.panEliminarDocs();
      return;
    }

    const item = limgdata.pop();
    let headers = new HttpHeaders();
    headers = headers.set('AppInstId', this.paniniService.appinstid);

    // Obtiene anverso 1
    this.paniniService.msgDialogoLoading = 'OBTENIENDO IMAGEN ANVERSO 1';
    this.paniniService.ejecutarRestPaniniGet(item['anv1url'], null, headers, 'arraybuffer').subscribe(
      respanv1 => {
        const base64anv1 = this.obtieneImgBase64(respanv1);
        const cheqAnv1 = 'data:image/jpeg;base64,' + base64anv1;
        this.infoCheques[item['docid']]['imganv1'] = cheqAnv1;


        // Obtiene anverso 2
        this.paniniService.msgDialogoLoading = 'OBTENIENDO IMAGEN ANVERSO 2';
        this.paniniService.ejecutarRestPaniniGet(item['anv2url'], null, headers, 'arraybuffer').subscribe(
          respanv2 => {
            const base64anv2 = this.obtieneImgBase64(respanv2);
            const cheqAnv2 = 'data:image/jpeg;base64,' + base64anv2;
            this.infoCheques[item['docid']]['imganv2'] = cheqAnv2;


            // Obtiene reverso 1
            this.paniniService.msgDialogoLoading = 'OBTENIENDO IMAGEN REVERSO 1';
            this.paniniService.ejecutarRestPaniniGet(item['rev1url'], null, headers, 'arraybuffer').subscribe(
              resprev1 => {
                const base64rev1 = this.obtieneImgBase64(resprev1);
                const cheqRev1 = 'data:image/jpeg;base64,' + base64rev1;
                this.infoCheques[item['docid']]['imgrev1'] = cheqRev1;


                // Obtiene reverso 2
                this.paniniService.msgDialogoLoading = 'OBTENIENDO IMAGEN REVERSO 2';
                this.paniniService.ejecutarRestPaniniGet(item['rev2url'], null, headers, 'arraybuffer').subscribe(
                  resprev2 => {
                    const base64rev2 = this.obtieneImgBase64(resprev2);
                    const cheqRev2 = 'data:image/jpeg;base64,' + base64rev2;
                    this.infoCheques[item['docid']]['imgrev2'] = cheqRev2;

                    // Obtiene siguente imagen
                    this.panObtenerImagenes(limgdata, xmlDocs);
                  },
                  error => {
                    this.manejaError(null, error);
                  }
                );
              },
              error => {
                this.manejaError(null, error);
              }
            );
          },
          error => {
            this.manejaError(null, error);
          }
        );
      },
      error => {
        this.manejaError(null, error);
      }
    );
  }

  obtieneImgBase64(imgbytes) {
    const uInt8Array = new Uint8Array(imgbytes);
    let i = uInt8Array.length;
    const binaryString = new Array(i);
    while (i--) {
      binaryString[i] = String.fromCharCode(uInt8Array[i]);
    }
    const data = binaryString.join('');
    const base64 = window.btoa(data);
    return base64;
  }

  obtieneEstado(respext) {
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(respext.toString(), 'text/xml');
    const printercartridge = xmlDoc.getElementsByTagName('PrinterCartridge');
    let valorEstado = null;
    if (printercartridge) {
      valorEstado = printercartridge[0].getElementsByTagName('Inserted')[0].childNodes[0].nodeValue;
    }
    return valorEstado;
  }

  /* Funciones internas*/
  private validarNoCheque(NoChequeMicValor) {
    if (this.estaVacio(NoChequeMicValor) || (NoChequeMicValor.indexOf('?') > -1) || (NoChequeMicValor.indexOf(' ') > -1) || (NoChequeMicValor.indexOf(';') > -1)) {
      return '000000';
    }
    return NoChequeMicValor;
  }

  private validaNoBanco(noBanMicValor) {
    if (this.estaVacio(noBanMicValor) || (noBanMicValor.indexOf('?') > -1) || (noBanMicValor.indexOf(' ') > -1) || (noBanMicValor.indexOf(';') > -1)) {
      return '00000000';
    }
    return noBanMicValor;
  }

  private validarCuenta(cuentaMicvalor) {
    if (this.estaVacio(cuentaMicvalor) || (cuentaMicvalor.indexOf('?') > -1) || (cuentaMicvalor.indexOf(' ') > -1) || (cuentaMicvalor.indexOf(';') > -1)) {
      return '0000000000';
    }
    return cuentaMicvalor;
  }

  private validarPin(pinMicValor) {
    if (this.estaVacio(pinMicValor) || (pinMicValor.indexOf('?') > -1) || (pinMicValor.indexOf(';') > -1)) {
      return '0000';
    }
    return pinMicValor;
  }


  /* Funciones acciones pantalla cheque*/
  public unirCheque() {
    if (this.unido) {
      return;
    }
    this.giro = true;
    this.lado = false;
    this.unido = !this.unido;
    this.classCheque = this.classUnido;
  }

  public separarCheque() {
    if (!this.unido) {
      return;
    }
    this.giro = false;
    this.lado = false;
    this.unido = !this.unido;
    this.classCheque = this.classSeparado;
  }

  public girarCheque() {
    this.lado = !this.lado;
  }

  public chequeAnt() {
    let index = this.listaCheques.findIndex(n => n.docid === this.chequeSeleccionado.docid);
    index = index - 1;
    if (index < 0) {
      index = 0;
    }
    this.chequeSeleccionado = this.listaCheques[index];
  }

  public chequeSig() {
    let index = this.listaCheques.findIndex(n => n.docid === this.chequeSeleccionado.docid);
    index = index + 1;
    if (index >= this.listaCheques.length) {
      index = this.listaCheques.length - 1;
    }
    this.chequeSeleccionado = this.listaCheques[index];
  }

  /* Funciones acciones pantalla lista cheques*/
  public eliminarCheque(reg) {
    this.confirmationService.confirm({
      message: 'Está seguro que desea eliminar?',
      header: 'Confirmación',
      accept: () => {
        const index = this.listaCheques.findIndex(n => n.docid === reg.docid);
        if (index >= 0) {
          this.listaCheques.splice(index, 1);
          if (this.listaCheques.length > 0) {
            this.chequeSeleccionado = this.listaCheques[0];
          } else {
            this.chequeSeleccionado = null;
          }
        } else {
          this.mostrarMensajeWarn('CHEQUE NO ENCONTRADO');
        }
        if (this.listaCheques.length !== this.numCheques) {
          this.btncapturar.nativeElement.style.display = 'inline-block';
          this.btndetener.nativeElement.style.display = 'inline-block';
          this.btnconfirmardatos.nativeElement.style.display = 'none';
          this.btnevaluacion.nativeElement.style.display = 'none';
          this.pasoactualpago = 0;
          this.rqMantenimiento.caccion = 0;
          this.btniniproceso.nativeElement.style.display = 'none';
        }
      }
    });
  }

  private obtenerLista() {
    return Object.keys(this.infoCheques).map(key => {
      return this.infoCheques[key];
    });
  }

  public accionDetener(): void {
    this.panDetener().subscribe(
      respext => {
        this.liberarDetenerDocs = false;
      },
      errorext => {
        this.manejaError(this.paniniService.apiMethods.detener.code, errorext);
      }
    );
  }

  public accionDetenerCapturar() {
    this.panDetener().subscribe(
      respext => {
        this.liberarDetenerDocs = false;
        this.panObtenerDocs();
      },
      errorext => {
        this.manejaError(this.paniniService.apiMethods.detener.code, errorext);
      }
    );
  }

  public accionEncender() {
    this.panDetener().subscribe(
      respext => {
        this.panEliminarDocs();
        this.panEncender();
      },
      errorext => {
        this.panEncender();
      }
    );
  }

  public accionApagar() {
    this.panDetener().subscribe(
      respext => {
        this.panApagar();
      },
      errorext => {
        this.panApagar();
      }
    );
  }

  public accionEscanearDialogo() {
    if (this.formDialogo != null && this.formDialogo.valid) {
      this.panEscanear();
    }
  }

  public accionEscanear() {
    if (!this.multiCheques) {
      this.panEscanear();
    } else if (this.multiCheques && !this.nCheqIndefinido) {
      this.mostrarDialogMultiCheque = true;
      this.numCheques = null;
    } else if (this.multiCheques && this.nCheqIndefinido) {
      this.numCheques = null;
      this.panEscanear();
    }
  }

  public accionIniciarProceso() {
    this.btniniproceso.nativeElement.style.display = 'none';

    this.lmantenimiento = [];
    this.rqMantenimiento = { 'mdatos': {} };

    this.pasoactualpago = 0;
    this.rqMantenimiento.caccion = 0;
    this.rqMantenimiento.mdatos.Fecha = this.fechaLote;
    this.rqMantenimiento.mdatos.Agencia = this.appService.dtoServicios.mradicacion.cagencia;
    this.rqMantenimiento.mdatos.DatosCheque = [];

    for (const i in this.listaCheques) {
      if (this.listaCheques.hasOwnProperty(i)) {
        const chq = this.listaCheques[i];
        if (this.estaVacio(chq.secuencia)) {
          chq.secuencia = Number(i + 1) * 5;
        }
        const item: any = {};
        item.Secuencia = chq.secuencia;
        item.Micr = chq.micr;
        // item.ImagenFrenteJ = chq.imganv1;
        // item.ImagenAtrasJ = chq.imgrev1;
        item.ImagenFrenteT = chq.imganv2.split('data:image/jpeg;base64,')[1];
        item.ImagenAtrasT = chq.imgrev2.split('data:image/jpeg;base64,')[1];

        this.rqMantenimiento.mdatos.DatosCheque.push(item);
      }
    }
    this.grabar();
  }

  public accionConfirmarDatos() {
    console.log('accionConfirmarDatos');
    this.confirmationService.confirm({
      message: 'Está seguro de los datos ingresados?',
      header: 'Confirmación',
      acceptLabel: 'Sí',
      rejectLabel: 'No',
      acceptIcon: 'pi pi-check',
      rejectIcon: 'pi pi-times',
      accept: () => {
        console.log('ejecuta accionConfirmarDatos');
        if (this.existenModificaciones()) {
          this.accionModificaDatos();
        } else {
          this.accionEvaluacion();
        }
      }
    });
  }

  private existenModificaciones() {
    for (const i in this.listaCheques) {
      if (this.listaCheques.hasOwnProperty(i)) {
        const chq = this.listaCheques[i];
        const chqini = this.buscaCheque(this.listaChequesIniciado, chq.secuencia);
        if (chqini == null) {
          this.mostrarMensajeError('CHEQUE ORIGINAL NO ENCONTRADO');
          throw new Error('CHEQUE ORIGINAL NO ENCONTRADO');
        }
        if (this.estaModificadoCheque(chqini, chq)) {
          return true;
        }
      }
    }
    return false;
  }

  private estaModificadoCheque(chqini, chq) {
    if (chqini.numcheque !== chq.numcheque) {
      return true;
    }
    if (chqini.numbanco !== chq.numbanco) {
      return true;
    }
    if (chqini.numcta !== chq.numcta) {
      return true;
    }
    if (chqini.numpin !== chq.numpin) {
      return true;
    }
    if (chqini.monto !== chq.monto) {
      return true;
    }
    if (chqini.femision !== chq.femision) {
      return true;
    }
    return false;
  }

  private obtieneChequesModificados() {
    const listaChequesMod = [];

    for (const i in this.listaCheques) {
      if (this.listaCheques.hasOwnProperty(i)) {
        const chq = this.listaCheques[i];
        const chqini = this.buscaCheque(this.listaChequesIniciado, chq.secuencia);
        if (chqini == null) {
          this.mostrarMensajeError('CHEQUE ORIGINAL NO ENCONTRADO');
          throw new Error('CHEQUE ORIGINAL NO ENCONTRADO');
        }
        if (this.estaModificadoCheque(chqini, chq)) {
          const item: any = {};
          item.Fecha = this.fechaLote;
          item.Agencia = this.appService.dtoServicios.mradicacion.cagencia;
          item.NumeroLote = chq.numlote;
          item.Secuencia = chq.secuencia;
          item.NumeroCheque = chq.numcheque;
          item.NumeroBanco = chq.numbanco;
          item.NumeroCuenta = chq.numcta;
          item.NumeroPin = chq.numpin;
          item.Valor = chq.monto;

          listaChequesMod.push(item);
        }
      }
    }
    return listaChequesMod;
  }

  private obtieneChequesEvaluacion() {
    const listaChequesVal = [];

    for (const i in this.listaCheques) {
      if (this.listaCheques.hasOwnProperty(i)) {
        const chq = this.listaCheques[i];
        const item: any = {};
        item.Fecha = this.fechaLote;
        item.Agencia = this.appService.dtoServicios.mradicacion.cagencia;
        item.Lote = chq.numlote;
        item.Secuencia = chq.secuencia;
        item.Cheque = chq.numcheque;
        item.Cuenta = chq.numcta;
        item.Valor = chq.monto;

        listaChequesVal.push(item);
      }
    }
    return listaChequesVal;
  }

  private obtieneChequesVerificacion(esrechazo) {
    const listaChequesVal = [];

    for (const i in this.listaCheques) {
      if (this.listaCheques.hasOwnProperty(i)) {
        const chq = this.listaCheques[i];
        const item: any = {};
        item.Fecha = this.fechaLote;
        item.Agencia = this.appService.dtoServicios.mradicacion.cagencia;
        item.Lote = chq.numlote;
        item.Secuencia = chq.secuencia;
        item.Cheque = chq.numcheque;
        item.Cuenta = chq.numcta;
        item.Valor = chq.monto;
        item.Firma1 = 0;
        item.Firma2 = 0;
        if (this.lfirmantesSeleccionados.length === 2) {
          item.Firma1 = Number(this.lfirmantesSeleccionados[0].IdFirmante);
          item.Firma2 = Number(this.lfirmantesSeleccionados[1].IdFirmante);

        } else if (this.lfirmantesSeleccionados.length === 1) {
          item.Firma1 = Number(this.lfirmantesSeleccionados[0].IdFirmante);
        }
        if (esrechazo) {
          item.Firma1 = 0;
          item.Firma2 = 0;
          item.CodResultado = 33;
          item.Resultado = 'DEVUELTO';
        } else {
          item.CodResultado = 0;
        }
        listaChequesVal.push(item);
      }
    }
    return listaChequesVal;
  }

  private obtieneChequesPago() {
    const listaChequesVal = [];

    for (const i in this.listaCheques) {
      if (this.listaCheques.hasOwnProperty(i)) {
        const chq = this.listaCheques[i];
        const item: any = {};
        item.Femision = chq.femision;
        item.Agencia = this.appService.dtoServicios.mradicacion.cagencia;
        item.Lote = chq.numlote;
        item.Secuencia = chq.secuencia;
        item.Cheque = chq.numcheque;
        item.Cuenta = chq.numcta;
        item.Valor = chq.monto;

        listaChequesVal.push(item);
      }
    }
    return listaChequesVal;
  }

  public accionModificaDatos() {
    this.lmantenimiento = [];
    this.rqMantenimiento = { 'mdatos': {} };

    this.pasoactualpago = 1;
    this.rqMantenimiento.caccion = 1;
    this.rqMantenimiento.mdatos.lChequesMod = this.obtieneChequesModificados();
    this.grabar();
  }

  public accionEvaluacion() {
    this.enproceso = false;
    this.btnconfirmardatos.nativeElement.style.display = 'none';
    this.btnevaluacion.nativeElement.style.display = 'inline-block';

    this.lmantenimiento = [];
    this.rqMantenimiento = { 'mdatos': {} };

    this.pasoactualpago = 2;
    this.rqMantenimiento.caccion = 2;
    this.rqMantenimiento.mdatos.lChequesVal = this.obtieneChequesEvaluacion();
    this.grabar();
  }

  /**
   * Cuando es verificacion manual y debe elegir una firma para validarlas
   */
  public accionVerificarFirmas() {
    if (this.estaVacio(this.lfirmantesSeleccionados) || this.lfirmantesSeleccionados.length > this.maxFirmas) {
      this.mostrarMensajeError('DEBE SELECCIONAR MÍNIMO 1, Y MÁXIMO 2 FIRMAS');
      return;
    }

    // this.btnconfirmardatos.nativeElement.style.display = 'none';
    // this.btnevaluacion.nativeElement.style.display = 'inline-block';

    this.lmantenimiento = [];
    this.rqMantenimiento = { 'mdatos': {} };

    this.pasoactualpago = 3;
    this.rqMantenimiento.caccion = 3;
    this.rqMantenimiento.mdatos.lChequesVal = this.obtieneChequesVerificacion(false);
    this.grabar();
  }

  /**
  * Cuando es verificacion manual y debe elegir una firma para validarlas
  */
  public accionVerificarFirmasRechazo() {
    this.lmantenimiento = [];
    this.rqMantenimiento = { 'mdatos': {} };

    this.pasoactualpago = 3;
    this.rqMantenimiento.caccion = 4;
    this.rqMantenimiento.mdatos.lChequesVal = this.obtieneChequesVerificacion(true);
    this.grabar();
  }

  public accionVerificarFirmasCerrar() {
    this.appService.dtoServicios.confirmationService.confirm({
      message: 'Está seguro de terminar?',
      header: 'Confirmación',
      accept: () => {
        this.mostrarDialogFirmantes = false;
        this.recargar(false);
      }
    });
  }

  public seleccionaToogle(firmante) {
    const index = this.lfirmantesSeleccionados.findIndex(n => n.IdFirmante === firmante.IdFirmante);
    if (index >= 0) {
      this.lfirmantesSeleccionados.splice(index, 1);
    } else {
      this.lfirmantesSeleccionados.push(firmante);
    }
  }

  public existeFirmanteSeleccionado(firmante) {
    const index = this.lfirmantesSeleccionados.findIndex(n => n.IdFirmante === firmante.IdFirmante);
    if (index >= 0) {
      return true;
    }
    return false;
  }

  public accionPagar() {
    this.eventoPagar.emit({
      lcheques: this.obtieneChequesPago(),
      Fecha: this.fechaLote,
      Agencia: this.appService.dtoServicios.mradicacion.cagencia,
      Lote: this.listaCheques[0].numlote,
      idrelacionado: this.idrelacionado
    });
  }

  grabar(): void {
    this.rqMantenimiento.mdatos.idrelacionado = this.idrelacionado;
    super.grabar();
  }

  public postCommit(resp: any) {
    if (resp.cod === 'OK') {
      // Si fue exitoso
      if (this.pasoactualpago === 0) {
        this.pasoactualpago = 1;
        this.btncapturar.nativeElement.style.display = 'none';
        this.btndetener.nativeElement.style.display = 'none';
        this.btnconfirmardatos.nativeElement.style.display = 'inline-block';
        this.btniniproceso.nativeElement.style.display = 'none';

        this.llenaDatosIniciarProceso(resp);
        this.eventoIniciaProceso.emit({ OPERACION: resp.OPERACION });

        this.unirCheque();
        this.tblcheques['el'].nativeElement.getElementsByTagName('input')[0].focus();
      } else if (this.pasoactualpago === 1) {
        this.editable = false;
        this.accionEvaluacion();
      } else if (this.pasoactualpago === 2) {
        this.btnevaluacion.nativeElement.style.display = 'none';

        this.editable = false;
        this.datosFirmas = resp.DatosFirmas;

        if (this.datosFirmas.Codigo === 'V') {
          this.pasoactualpago = 3;
          for (const i in this.datosFirmas.Firmantes) {
            if (this.datosFirmas.Firmantes.hasOwnProperty(i)) {
              const firmante = this.datosFirmas.Firmantes[i];
              firmante.Firmabase64 = 'data:image/jpeg;base64,' + firmante.Firma;
            }
          }
          this.mostrarDialogFirmantes = true;
          setTimeout(() => { this.btnverificarfirmas.nativeElement.focus(); }, 100);
        } else if (this.datosFirmas.Codigo === 'S') {
          this.pasoactualpago = 4;
          this.mensajeValidacion = 'PAGO PERMITIDO, PUEDE PROCER A PAGAR';
          this.procederpago = true;
          this.mostrarDialogMensajes = true;

          this.btnevaluacion.nativeElement.style.display = 'none';
          this.btnpagar.nativeElement.style.display = 'inline-block';
        } else if (this.datosFirmas.Codigo === 'N') {
          this.mensajeValidacion = 'PAGO DENEGADO';
          this.procederpago = false;
          this.mostrarDialogMensajes = true;
        }
      } else if (this.pasoactualpago === 3) {
        if (this.rqMantenimiento.caccion === 3) {
          this.datosVerificaFirmas = resp.data;
          this.limpiamsgprevios = false;
          this.acumularmensajes = true;
          // this.muestraexito = false;

          this.mostrarDialogFirmantes = false;
          if (this.datosVerificaFirmas.Codigo === 0) {
            this.pasoactualpago = 4;
            this.mensajeValidacion = 'CHEQUE VERIFICADO, PROCEDER A PAGAR';
            this.procederpago = true;
            this.mostrarDialogMensajes = true;

            this.btnpagar.nativeElement.style.display = 'inline-block';
          } else {
            this.mensajeValidacion = 'NO PAGAR';
            this.procederpago = false;
            this.mostrarDialogMensajes = true;
          }
        } else if (this.rqMantenimiento.caccion === 4) {
          this.mostrarDialogFirmantes = false;
          this.mensajeValidacion = 'FIRMAS RECHAZADAS';
          this.procederpago = false;
          this.mostrarDialogMensajes = true;
        }
      }
    } else {
      // Si dio error
      if (this.pasoactualpago === 0) {
        this.btniniproceso.nativeElement.style.display = 'inline-block';
        // Iniciar proceso err
        this.llenaDatosIniciarProceso(resp);
      } else if (this.pasoactualpago === 1) {
        // Modificar datos err

      } else if (this.pasoactualpago === 2) {
        // Evaluacion err
      } else if (this.pasoactualpago === 3) {
        this.mostrarMensajeError(resp.msgusu);
      }
    }
  }

  public llenaDatosIniciarProceso(resp) {
    const ldatosSalida = resp.data ? resp.data.DatosSalida : null;
    this.idrelacionado = resp.idrelacionado;
    this.actualizaDatosCheque(ldatosSalida);
    this.sumaTotal();
    this.listaChequesIniciado = JSON.parse(JSON.stringify(this.listaCheques));

  }

  private actualizaDatosCheque(ldatosSalida) {
    if (this.estaVacio(ldatosSalida)) {
      return;
    }
    for (const i in ldatosSalida) {
      if (ldatosSalida.hasOwnProperty(i)) {
        const chqout = ldatosSalida[i];
        const chq = this.buscaCheque(this.listaCheques, chqout.Secuencia);
        if (chq != null) {
          chq.numlote = chqout.Lote;
          chq.numbanco = chqout.Banco;
          chq.numcheque = chqout.Cheque;
          chq.numcta = chqout.Cuenta;
          chq.numpin = chqout.Pin;
          chq.monto = chqout.Valor;
          chq.femision = chqout.FechaGiro;
        }
      }
    }
  }

  private buscaCheque(listaChq, secuencia) {
    for (const i in listaChq) {
      if (listaChq.hasOwnProperty(i)) {
        const chq = listaChq[i];
        if (chq.secuencia === secuencia) {
          return chq;
        }
      }
    }
    return null;
  }

  public sumaTotal() {
    setTimeout(() => {
      this.montoTotal = 0;
      for (const i in this.listaCheques) {
        if (this.listaCheques.hasOwnProperty(i)) {
          const chq = this.listaCheques[i];
          if (!Number.isNaN(chq.monto)) {
            this.montoTotal = this.montoTotal + chq.monto;
          }
        }
      }
    }, 1000);
  }

  eventoInput(e, reg, field) {
    let k = null;
    if (e.which) {
      k = e.which;
    } else if (e.keyCode) {
      k = e.keyCode;
    }

    // 106 -> *
    if (k === 106) {
      reg[field] = null;
    }
    // 189 -> -
    // 190 -> .
    if (k === 189 || k === 190) {
      if (e.target.hasAttribute('numero')) {
        if (this.estaVacio(reg[field])) {
          reg[field] = 0;
        }
        if (k === 189) {
          reg[field] = Number(reg[field]) * 1000;
          if (reg[field] < 0) {
            reg[field] = reg[field] * -1;
          }
        } else {
          reg[field] = Number(reg[field]) * 100;
        }
      }
    }
  }
}
