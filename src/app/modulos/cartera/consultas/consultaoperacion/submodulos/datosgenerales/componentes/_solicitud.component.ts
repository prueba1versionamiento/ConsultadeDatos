import { Component, OnInit, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';

@Component({
  selector: 'app-solicitud',
  template: '',
  standalone: true
})
export class SolicitudComponent extends BaseComponent implements OnInit, AfterViewInit {
  public loriginadores: any;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'RUBROS', 'DtoRubro', true, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
    this.mcampos.camposfecha.faprobacion = null;
    this.mcampos.camposfecha.fapertura = null;
    this.mcampos.camposfecha.fvencimiento = null;
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    //
  }

  actualizar() {
    //
  }

  eliminar() {
    super.eliminar();
  }

  cancelar() {
    //
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {
    if (this.estaVacio(this.mfiltrosigual.coperacion)) {
      return false;
    }
    this.rqConsulta.CODIGOCONSULTA = 'CONSULTAOPERACIONCARTERA';
    this.rqConsulta.coperacion = this.mfiltrosigual.coperacion;
    super.consultar();
  }

  public fijarFiltrosConsulta() {

  }

  validaFiltrosConsulta(): boolean {
    if (this.estaVacio(this.mfiltrosigual.coperacion)) {
      this.mostrarMensajeError('OPERACIÓN REQUERIDA');
      return false;
    }
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);

    if (resp.cod !== 'OK') {
      return;
    }
    const moperacion = resp.OPERACION != null ? resp.OPERACION[0] : null;
    const mtcaroperacion = resp.TCAROPERACION != null ? resp.TCAROPERACION[0] : null;

    if ((this.mod === 3 && this.tran === 100) || (this.mod === 7 && this.tran === 1001)) {
      if (!moperacion.loriginadores || moperacion.loriginadores.length === 0) {
        this.loriginadores = [];
      } else {
        this.loriginadores = moperacion.loriginadores.map(item => ({
          fvigencia: item[0],
          usuario: item[1],
          nombre: item[2],
          fcaducidad: item[3]
        }));
      }
    }

    super.crearnuevoRegistro();
    this.registro = Object.assign(this.registro, moperacion, mtcaroperacion);
    this.generaCamposFechaRegistro(this.registro);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {

  }

  validaGrabar() {
    return super.validaGrabar('NO HA REALIZADADO LA VALIDACIÓN DEL FORMULARIO[DATOS GENERAL]');
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

}
