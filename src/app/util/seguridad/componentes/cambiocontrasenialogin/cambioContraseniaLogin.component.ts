import { Component, OnInit, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { CimaUtil } from '@cima/libreria/util/componentes/cima-util.component';
import { AlertComponent } from '@cima/util/componentes/alert/alert.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-cambio-contrasenia-login',
  templateUrl: 'cambioContraseniaLogin.html',
  standalone: true,
  imports: [SharedModule, AlertComponent]
})
export class CambioContraseniaLoginComponent extends BaseComponent implements OnInit, AfterViewInit {

  politica: any = new Object();
  usuario: any = new Object();

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'USUARIOPOLITICA', true, true);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
    this.tabid = null;
    this.appService.modelo.cc = 1;
    this.consultar();
    this.appService.cambiopassword = localStorage.getItem('pss') === '1';
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    // NO APLICA
  }

  actualizar() {
    super.actualizar();
  }

  eliminar() {
    // NO APLICA
  }

  cancelar() {
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {
    if (this.estaVacio(this.appService.dtoServicios.mradicacion)) {
      return;
    }

    if (this.enproceso) {
      return; // Si esta en ejecucion al core no volver a consultar.
    }
    this.enproceso = true;

    //Preguntar por esta variable
    this.formvalidado = true;

    const rqConsulta: any = new Object();
    rqConsulta.cmodulo = '2';
    rqConsulta.ctransaccion = '10';
    rqConsulta.CODIGOCONSULTA = 'USUARIOPOLITICA';

    this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API }).subscribe(
      resp => {
        if (resp.cod !== 'OK') {
          this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
        }
        this.postQuery(resp);
        this.respuestacore = resp;
        this.enproceso = false;
      },
      error => {
        this.appService.dtoServicios.manejoError(this.tabid, error);
        this.enproceso = false;
      }
    );
  }


  public fijarFiltrosConsulta() {
    this.mfiltrosigual.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.mfiltrosigual.pk_ccanal = 'OFI';
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    this.politica = resp['POLITICA'];
    if (this.politica == null) {
      this.politica = new Object();
    }
    this.usuario = resp['USUARIO'];
    if (this.usuario == null) {
      this.usuario = new Object();
    }
    //this.selectRegistro(this.registro);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {

    if (this.mcampos.confirmarcon !== this.mcampos.nuevacon) {
      this.mostrarMensajeError('LA NUEVA CONSTRASEÑA NO COINCIDE CON LA CONSTRASEÑA DE CONFIRMACIÓN');
      return;
    }

    //Validacion de caracteres especiales
    if (this.validarTildesYenies(this.mcampos.nuevacon)) {
      return;
    }

    if (this.validarLongitud(this.mcampos.nuevacon)) {
      return;
    }

    if (this.validarMayusculas(this.mcampos.nuevacon)) {
      return;
    }

    if (this.validarMinusculas(this.mcampos.nuevacon)) {
      return;
    }

    if (this.validarNumeros(this.mcampos.nuevacon)) {
      return;
    }

    if (this.validarCaracteresEspeciales(this.mcampos.nuevacon)) {
      return;
    }

    this.rqMantenimiento.mdatos.new = CimaUtil.hashSHA256(this.mcampos.confirmarcon);
    this.rqMantenimiento.mdatos.old = CimaUtil.hashSHA256(this.mcampos.anteriorcon);
    this.rqMantenimiento.cmodulo = 2;
    this.rqMantenimiento.ctransaccion = 10;

    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
    if (resp['cambioexitoso'] != null && resp['cambioexitoso'] === true) {
      this.appService.cambiopassword = false;
      this.appService.dtoServicios.logout(false);
      this.appService.cerrarTabs();
      if (this.appService.dtoServicios.config.useKeycloak) {
        this.router.navigate(['/loginV3']);
      } else {
        console.log('Cambio de contraseña exitoso, redirigiendo a loginV2');
        this.router.navigate(['/loginV2']);
      }
    }
  }

  public async cancelarCambio() {
    await this.appService.dtoServicios.logout(false);
    window.location.replace('/#/');
  }

  validarTildesYenies(value: string): boolean {
    const caracteresEspeciales = /[áéíóúüñÁÉÍÓÚÜÑ]/;
    if (caracteresEspeciales.test(value)) {
      //Mensaje SEG-055
      this.mostrarMensajeError('LA CONTRASEÑA NO DEBE CONTENER LOS SIGUIENTES CARACTERES (TILDES, Ñ-ñ)');
      return true
    }

    return false;
  }

  validarLongitud(value: string): boolean {
    if (this.politica.longitud != null && value.length < this.politica.longitud) {
      //Mensaje SEG-008
      this.mostrarMensajeError("LONGITUD MÍNIMA DEL PASSWORD DEBE SER DE " + this.politica.longitud + " CARACTERES");
      return true
    }

    return false;
  }

  validarMayusculas(value: string): boolean {
    const mayusculas = value.match(/[A-Z]/g)?.length || 0;
    if (this.politica.mayusculas != null && mayusculas < this.politica.mayusculas) {
      //Mensaje SEG-010
      this.mostrarMensajeError("EL PASSWORD DEBE TENER POR LO MENOS " + this.politica.mayusculas + " LETRAS MAYUSCULAS.");
      return true
    }

    return false;
  }

  validarMinusculas(value: string): boolean {
    const minusculas = value.match(/[a-z]/g)?.length || 0;
    if (this.politica.minusculas != null && minusculas < this.politica.minusculas) {
      //Mensaje SEG-011
      this.mostrarMensajeError("EL PASSWORD DEBE TENER POR LO MENOS " + this.politica.minusculas + " LETRAS MINUSCULAS.");
      return true;
    }

    return false;
  }

  validarNumeros(value: string): boolean {
    const numeros = value.match(/[0-9]/g)?.length || 0;
    if (this.politica.numeros != null && numeros < this.politica.numeros) {
      //Mensaje SEG-009
      this.mostrarMensajeError("EL PASSWORD DEBE TENER POR LO MENOS " + this.politica.numeros + " NUMEROS.");
      return true;
    }

    return false;
  }

  validarCaracteresEspeciales(value: string): boolean {
    const caracteresEspeciales = /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/;
    const especiales = value.match(caracteresEspeciales)?.length || 0;
    if (this.politica.especiales != null && especiales < this.politica.especiales) {
      //Mensaje SEG-012
      this.mostrarMensajeError("EL PASSWORD DEBE TENER POR LO MENOS " + this.politica.especiales + " CARACTERES ESPECIALES.");
      return true;
    }

    return false;
  }

}

