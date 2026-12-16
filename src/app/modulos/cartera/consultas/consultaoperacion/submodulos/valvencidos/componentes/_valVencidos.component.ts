import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-val-vencidos',
  templateUrl: '_valVencidos.html',
  standalone: true,
  imports: [SharedModule],
})
export class ValVencidosComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public cxp = null;

  public fcontable;

  public mtotales: any = {};

  public capporvencer = null;

  public saldoprecancelacion = null;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'VALVENCIDOS', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);
    this.mcampos.ffvencimiento = this.fechaactual;
    this.fijarFcontable(this.appService.dtoServicios.mradicacion.fcontable);
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    // No existe para la consulta de tabla amortizacion
  }

  actualizar() {
    // No existe para la consulta de tabla amortizacion
  }

  eliminar() {
    // No existe para la consulta de tabla amortizacion
  }

  cancelar() {
    // No existe para la consulta de tabla amortizacion
  }

  public selectRegistro(registro: any) {
    // No existe para la consulta de tabla amortizacion
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.rqConsulta.coperacion = this.mfiltrosigual.coperacion;
    this.rqConsulta.ffvencimiento = this.fechaToInteger(this.mcampos.ffvencimiento);
    this.rqConsulta.numcuotasconsulta = this.mcampos.numcuotasconsulta;
    this.rqConsulta.mdatos.CODIGOCONSULTA = 'CONSULTAVENCPRECANCELCARTERA';
    super.consultar();
  }

  public fijarFcontable(pfcontable: any) {
    this.fcontable = this.integerToDate(pfcontable);
  }

  public consultarAnterior() {
    //
  }

  public consultarSiguiente() {
    //
  }

  public fijarFiltrosConsulta() {

  }

  validaFiltrosConsulta(): boolean {
    if (this.mfiltrosigual.coperacion === 0 || this.mfiltrosigual.coperacion === undefined) {
      this.mostrarMensajeError('OPERACIÓN REQUERIDA');
      return;
    }
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    if (resp.cod !== 'OK') {
      return;
    }

    this.lregistros = resp.RUBROS;
    this.cxp = resp.CXP;
    this.mtotales = resp.TOTALES[0];
    this.capporvencer = resp.CAPITALPORVENCER;
    this.saldoprecancelacion = !this.estaVacio(resp.SALDO[0]) ? resp.SALDO[0].saldo : null;
  }

  grabar(): void {
    // No existe para la consulta de tabla amortizacion
  }

  public crearDtoMantenimiento() {
    // No existe para la consulta de tabla amortizacion
  }

  public postCommit(resp: any) {
    // No existe para la consulta de tabla amortizacion
  }
}
