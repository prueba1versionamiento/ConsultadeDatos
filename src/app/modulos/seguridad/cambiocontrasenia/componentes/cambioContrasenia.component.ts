import { Component, OnInit, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { CimaUtil } from '@cima/libreria/util/componentes/cima-util.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-cambio-contrasenia',
  templateUrl: 'cambioContrasenia.html',
  standalone: true,
  imports: [SharedModule]
})
export class CambioContraseniaComponent extends BaseComponent implements OnInit, AfterViewInit {

  politica: any = new Object();
  usuario: any = new Object();
  showAnteriorPassword: boolean = false;
  showNuevoPassword: boolean = false;
  showConfirmarPassword: boolean = false;
  contraseniaAnteriorAux = '';
  contraseniaNuevoAux = '';
  contraseniaConfirmarAux = '';
  contraseniaAnteriorReal: string = '';
  contraseniaNuevoReal: string = '';
  contraseniaConfirmarReal: string = '';


  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'USUARIOPOLITICA', true, true);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
    if (this.appService.dtoServicios.mradicacion.cusuario !== undefined && this.appService.dtoServicios.mradicacion.cusuario != null) {
      this.mfiltrosigual.pk_cusuario = this.appService.dtoServicios.mradicacion.cusuario;
      this.consultar();
    }
  }

  ngAfterViewInit() {
    this.verificaValidacionForm = false;
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
  }

  actualizar() {
    super.actualizar();
  }

  eliminar() {
    super.eliminar();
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

    const rqConsulta: any = new Object();
    rqConsulta.cmodulo = '2';
    rqConsulta.ctransaccion = '10';
    rqConsulta.CODIGOCONSULTA = 'USUARIOPOLITICA';

    this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API }).subscribe(
      resp => {
        if (resp.cod !== 'OK') {
          this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { limpiamsg: false }); // solo presenta errores.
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

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    this.mcampos.anteriorcon = null;
    this.mcampos.nuevacon = null;
    this.mcampos.confirmarcon = null;

    this.politica = resp['POLITICA'];
    if (this.politica == null) {
      this.politica = new Object();
    }
    this.usuario = resp['USUARIO'];
    if (this.usuario == null) {
      this.usuario = new Object();
    }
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
    this.lmantenimiento = []; // Encerar Mantenimiento
    //this.crearDtoMantenimiento();
    // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }

  validarTildesYenies(value: string): boolean {
    const caracteresEspeciales = /[áéíóúüñÁÉÍÓÚÜÑ]/;
    if (caracteresEspeciales.test(value)) {
      //Mensaje SEG-055
      this.mostrarMensajeError('LA CONTRASEÑA NO DEBE CONTENER LOS SIGUIENTES CARACTERES (TILDES, Ñ-ñ)');
      return true;
    }

    return false;
  }

  validarLongitud(value: string): boolean {
    if (this.politica.longitud != null && (value?.length || 0) < this.politica.longitud) {
      //Mensaje SEG-008
      this.mostrarMensajeError("LONGITUD MÍNIMA DEL PASSWORD DEBE SER DE " + this.politica.longitud + " CARACTERES");
      return true;
    }

    return false;
  }

  validarMayusculas(value: string): boolean {
    const mayusculas = value.match(/[A-Z]/g)?.length || 0;
    if (this.politica.mayusculas != null && mayusculas < this.politica.mayusculas) {
      //Mensaje SEG-010
      this.mostrarMensajeError("EL PASSWORD DEBE TENER POR LO MENOS " + this.politica.mayusculas + " LETRAS MAYUSCULAS.");
      return true;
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

  //Visibilidad para campo Anterior Password
  toggleAnteriorPassword() {
    this.showAnteriorPassword = !this.showAnteriorPassword;
    if (this.showAnteriorPassword) {
      this.contraseniaAnteriorAux = this.contraseniaAnteriorReal;
    } else {
      this.contraseniaAnteriorAux = this.contraseniaAnteriorReal.replace(/./g, "•");
    }
  }

  //Visibilidad para campo Nuevo Password
  toggleNuevoPassword() {
    this.showNuevoPassword = !this.showNuevoPassword;
    if (this.showNuevoPassword) {
      this.contraseniaNuevoAux = this.contraseniaNuevoReal;
    } else {
      this.contraseniaNuevoAux = this.contraseniaNuevoReal.replace(/./g, "•");
    }
  }

  //Visibilidad para campo Confirmar Password
  toggleConfirmarPassword() {
    this.showConfirmarPassword = !this.showConfirmarPassword;
    if (this.showConfirmarPassword) {
      this.contraseniaConfirmarAux = this.contraseniaConfirmarReal;
    } else {
      this.contraseniaConfirmarAux = this.contraseniaConfirmarReal.replace(/./g, "•");
    }
  }
}
