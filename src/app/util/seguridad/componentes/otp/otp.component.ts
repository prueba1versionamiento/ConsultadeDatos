import { Component, NgModule, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Message } from '@cima/libreria/Message';
import { v4 as uuidv4 } from 'uuid';

import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { ImpresionService } from '../../../servicios/impresion.service';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-otp',
  templateUrl: './otp.component.html',
  standalone: true,
  imports: [SharedModule],
})
export class OtpComponent implements OnInit {

  /**Control de ejecucion del otp, previene que se ejecute varias veces el boton del otp. */
  private enejecucion = false;

  public cseg = null;
  /**Objeto que contine mensajes aplicativos. */
  msgs: Message[] = [];

  constructor(private router: Router, public appService: AppService, public impresionService: ImpresionService) { }

  ngOnInit() {

  }

  /**Invoca al core para realizar la validaicon del otp. */
  ejecutaValidacionOtp() {
    this.msgs = [];
    if (this.enejecucion) {
      return;
    }
    this.enejecucion = true;

    const metadataMantenimiento = new Object();
    // const cmoduloorg = sessionStorage.getItem('m');
    // const ctransaccionorg = sessionStorage.getItem('t');
    // metadataMantenimiento['CODMODULOORIGEN'] = cmoduloorg;
    // metadataMantenimiento['CODTRANSACCIONORIGEN'] = ctransaccionorg;
    metadataMantenimiento['cmodulo'] = 2;
    metadataMantenimiento['ctransaccion'] = 0;
    metadataMantenimiento['claveotp'] = this.cseg;

    this.appService.dtoServicios.ejecutarRestMantenimiento(metadataMantenimiento, { tabindex: 0, baseurl: environment.ZIMA_CORE_API }).subscribe(
      resp => {
        this.appService.dtoServicios.llenarMensaje(null, resp, { muestraexito: true });
        this.manejaRespuestaOtp(resp);
        this.enejecucion = false;
      },
      error => {
        this.enejecucion = false;
        this.appService.dtoServicios.manejoError(null, error);
      }
    );
  }

  /**Manejo respuesta de ejecucion de login. */
  private manejaRespuestaOtp(resp: any) {
    const msgs = [];
    if (resp.cod === 'OK') {
      this.appService.modelo = {};
      if (resp.resultadovalidaotp !== null && resp.resultadovalidaotp !== undefined) {
        this.appService.validarotp = !resp.resultadovalidaotp;
        localStorage.setItem('validarotp', !resp.resultadovalidaotp + '');
      }

      if (!this.appService.validarotp && !this.appService.cambiopassword) {
        msgs.push({ id: uuidv4(), severity: 'success', summary: 'INGRESO EXITOSO, BIENVENIDO: ' + this.appService.dtoServicios.mradicacion.cusuario });
        this.appService.dtoServicios.mostrarMensaje(null, false, msgs);
      }
      if (this.appService.cambiopassword) {
        msgs.push({ id: uuidv4(), severity: 'success', summary: 'CAMBIO DE CONTRASEÑA REQUERIDO PARA EL USUARIO: ' + this.appService.dtoServicios.mradicacion.cusuario });
        this.appService.dtoServicios.mostrarMensaje(null, false, msgs);
      }
    }
  }

  public cancelar() {
    this.appService.dtoServicios.encerarCredencialesLogin();
    location.reload();
  }

}
