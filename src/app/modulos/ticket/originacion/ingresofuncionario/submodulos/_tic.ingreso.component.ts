import { Component, Input, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { SharedModule } from '../../../../../util/shared/shared.module';
@Component({
  selector: 'app-tic-ingreso',
  templateUrl: '_tic.ingreso.html',
  standalone: true,
  imports: [SharedModule]
})
export class TicIngresoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('ngForm', { static: true }) ngForm: NgForm;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TticTicket', 'TTICTICKET', true);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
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
    this.registro = registro;
  }

  // Inicia CONSULTA *********************

  consultar() {
    // La consulta se hace desde el componente padre.
  }

  public crearDtoConsulta(): Consulta {
    const consulta = super.crearConsulta(this.entityBean, 'N', '', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona = t.cpersona and i.pk.ccompania = t.ccompania');
    consulta.cantidad = 100;
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta(ticketid: any) {
    this.mfiltros.pk = ticketid;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    const reg = { ...this.registro };
    super.postQueryEntityBean(resp);

    if (this.estaVacio(resp.TTICTICKET)) {
      this.registro = reg;
    }
    if (!this.estaVacio(resp.DETALLE)) {
      this.registro.tipoidenticcatalogo = resp.DETALLE.tipoidentificaccatalogo;
      this.registro.tipoidenticdetalle = resp.DETALLE.tipoidentificacdetalle;
    }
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
    super.postCommitEntityBean(resp);
  }

  public llenarDatosFuncionario() {
    this.iniciarCamposTicket();
    this.registro.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
    this.registro.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
    this.registro.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.registro.cestado = '1';
    this.registro.esanonimo = false;
    this.registro.frecepcion = this.appService.dtoServicios.mradicacion.ftrabajo;
  }

  public iniciarCamposTicket() {
    this.registro.tipodeticket = 'QF';
    this.registro.ccanalrecepcion = 'W';
    this.registro.ctipotransaccion = 'NC';
    this.registro.cconcepto = 'Q011';
    this.registro.cprioridad = 1;
  }
}
