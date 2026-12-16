import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { TipoProductoComponent } from '../../../../../../generales/tipoproducto/componentes/tipoProducto.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-solicitud',
  template: '',
  standalone: true,
  imports: [SharedModule]
})
export class SolicitudComponent extends BaseComponent implements OnInit, AfterViewInit {

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'RUBROS', 'TABLA', true, false);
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
    if (this.estaVacio(this.mfiltros.coperacion)) {
      return false;
    }
    this.rqConsulta.CODIGOCONSULTA = 'CONSULTAOPERACIONPLAZO';
    this.rqConsulta.coperacion = this.mfiltros.coperacion;
    super.consultar();
  }

  public fijarFiltrosConsulta() {

  }

  validaFiltrosConsulta(): boolean {
    if (this.estaVacio(this.mfiltros.coperacion)) {
      this.mostrarMensajeError('OPERACI�N REQUERIDA');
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
    const mtcaroperacion = resp.TPLAOPERACION != null ? resp.TPLAOPERACION[0] : null;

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
