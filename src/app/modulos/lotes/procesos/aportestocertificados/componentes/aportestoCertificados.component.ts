import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-aportes-to-certificados',
  templateUrl: 'aportestoCertificados.html',
  standalone: true,
  imports: [SharedModule]
})
export class AportestoCertificadosComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;
  public fejecucion: any;


  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TloteModuloTareas', 'LOTETRANSACCION', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.inicializar();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
  }

  actualizar() {
  }

  eliminar() {
  }

  cancelar() {
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 'ordenmod, t.orden', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TloteModulo', 'orden', 'ordenmod', 'i.pk.cmodulo = t.pk.cmodulo and i.pk.clote = t.pk.clote');
    consulta.addSubquery('TgenModulo', 'nombre', 'nmodulo', 'i.pk = t.pk.cmodulo');
    consulta.addSubquery('TloteTareas', 'nombre', 'ntarea', 'i.pk.cmodulo = t.pk.cmodulo and i.pk.ctarea = t.pk.ctarea');

    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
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
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.rqMantenimiento.CLOTE = this.mfiltros.pk_clote;
    this.rqMantenimiento.fejecucion = this.fechaToInteger(this.fejecucion);
    // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
    super.grabar();
  }

  public crearDtoMantenimiento() {
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }

  inicializar() {
    this.mcampos.nmodulo = 'LOTES';
    this.mcampos.ntransaccion = 'PASO DE APORTES A CERTIFICADOS DE DEPÓSITO';
    this.mfiltros.pk_clote = 'APORTES_TO_CERTIFICADOS';
    this.consultar();
  }
}
