import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovCuentasFitComponent } from '@cima/modulos/cartera/daquilema/lov/cuentasfit/componentes/lov.cuentasFit.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-cuentas-debito-fit',
  templateUrl: '_cuentasDebitoFit.html',
  standalone: true,
  imports: [SharedModule, LovCuentasFitComponent]
})
export class CuentasDebitoFitComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovCuentasFitComponent, { static: false })
  private lovCuentasAhorroFit: LovCuentasFitComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcarSolicitudDebitos', 'CUENTASVISTADEB', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.llamarnuevo = false;
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    if (this.estaVacio(this.mcampos.cpersona)) {
      this.mostrarMensajeError('PERSONA REQUERIDA');
      return;
    }
    super.crearNuevo();
    this.registro.pk.csolicitud = this.mfiltros.pk_csolicitud;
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

  }

  public consultarAnterior() {
    if (!this.validaFiltrosRequeridos()) {
      return;
    }
    super.consultarAnterior();
  }

  public consultarSiguiente() {
    if (!this.validaFiltrosRequeridos()) {
      return;
    }
    super.consultarSiguiente();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.secuencia', this.mfiltros, this.mfiltrosesp);
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {

  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  /**Muestra lov de operaciones a la vista para creditos a cuenta. */
  mostrarLovOperacionVista(): void {
    if (this.mcampos.cpersona === undefined) {
      this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
      return;
    }
    //this.lovCuentasAhorroFit.rqConsulta.permitedebitoscreditos = '1';
    //this.lovCuentasAhorroFit.mfiltros.cpersona = this.mcampos.cpersona;
    this.lovCuentasAhorroFit.mcampos.cpersona = this.mcampos.cpersona;
    this.lovCuentasAhorroFit.consultar();
    this.lovCuentasAhorroFit.showDialog();
  }

  /**Retorno de lov de operacion de vista. */
  fijarLovOperacionVistaSelec(reg: any): void {
    //this.registro.mdatos.cmoneda = reg.registro.cmoneda;
    this.registro.coperacionvista = reg.registro.ccuenta;
  }

}
