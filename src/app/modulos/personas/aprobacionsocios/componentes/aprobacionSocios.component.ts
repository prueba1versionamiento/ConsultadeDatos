import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-aprobacion-socios',
  templateUrl: 'aprobacionSocios.html',
  standalone: true,
  imports: [SharedModule]
})
export class AprobacionSociosComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TperPersonaDetalle', 'APRUEBASOCIOS', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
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
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {
    const finicio = this.fechaToString(this.mcampos.ffinicio) + ' 00:00:00';
    const ffin = this.fechaToString(this.mcampos.fffin) + ' 23:59:59';

    this.rqConsulta.CODIGOCONSULTA = 'SOCIOSAPR';
    this.rqConsulta.finicio = finicio;
    this.rqConsulta.ffin = ffin;

    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.fingreso, t.nombre', this.mfiltros, this.mfiltrosesp);
    consulta.cantidad = 20;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {

  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();

    const finicio = this.fechaToString(this.mcampos.ffinicio) + ' 00:00:00';
    const ffin = this.fechaToString(this.mcampos.fffin) + ' 23:59:59';
    const faprobacion = this.fechaToString(this.mcampos.faprobacion) + ' 00:00:00';

    this.rqMantenimiento.finicio = finicio;
    this.rqMantenimiento.ffin = ffin;
    this.rqMantenimiento.faprobacion = faprobacion;
    this.rqMantenimiento.numeroactaaprobacion = this.mcampos.numeroactaaprobacion;

    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  validaGrabar() {
    if (this.estaVacio(this.mcampos.ffinicio)) {
      this.mostrarMensajeError('FECHA DE INICIO REQUERIDO');
      return;
    }
    if (this.estaVacio(this.mcampos.fffin)) {
      this.mostrarMensajeError('FECHA DE FIN REQUERIDO');
      return;
    }
    if (this.estaVacio(this.mcampos.faprobacion)) {
      this.mostrarMensajeError('FECHA DE APROBACIÓN REQUERIDO');
      return;
    }
    if (this.estaVacio(this.mcampos.numeroactaaprobacion)) {
      this.mostrarMensajeError('NUM ACTA DE APROBACIÓN REQUERIDO');
      return;
    }
    return super.validaGrabar();
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }


}
