import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-saldo',
  templateUrl: 'saldo.html',
  standalone: true,
  imports: [SharedModule]
})
export class SaldoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public ltiposaldo: SelectItem[] = [{ label: '...', value: null }];

  public lmodulo: SelectItem[] = [{ label: '...', value: null }];

  public lclase: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TmonSaldo', 'SALDO', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();
    //  this.consultar();  // para ejecutar consultas automaticas.
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    if (this.mfiltros.ctiposaldo == null) {
      super.mostrarMensajeError('TIPO DE SALDO REQUERIDO');
      return;
    }
    super.crearNuevo();
    this.registro.cclase = this.mfiltros.ctiposaldo;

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
  public ejecutarCons(event) {
    this.consultar();
  }
  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.nombre', this.mfiltros, this.mfiltrosesp);
    consulta.cantidad = 50;
    consulta.addSubquery('TgenModulo', 'nombre', 'nmodulo', 'i.pk = t.cmodulo');
    consulta.addSubquery('TmonTipoSaldo', 'nombre', 'ntiposaldo', 'i.pk = t.ctiposaldo');
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    if (this.mfiltros.ctiposaldo == null) {
      super.mostrarMensajeError('TIPO DE SALDO REQUERIDO');
      return false;
    }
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

  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();

    const consultaTipoSaldo = super.crearConsulta('TmonTipoSaldo', 'Y', 't.nombre', null, null);
    consultaTipoSaldo.cantidad = 100;
    this.addConsultaCatalogos('MONTIPOSALDO', consultaTipoSaldo, this.ltiposaldo, super.llenaListaCatalogo);

    const consultaModulos = super.crearConsulta('TgenModulo', 'Y', 't.nombre', null, null);
    consultaModulos.cantidad = 100;
    this.addConsultaCatalogos('MODULOS', consultaModulos, this.lmodulo, super.llenaListaCatalogo);

    const consultaClase = super.crearConsulta('TmonClase', 'Y', 't.nombre', null, null);
    consultaClase.cantidad = 100;
    this.addConsultaCatalogos('MONCLASE', consultaClase, this.lclase, super.llenaListaCatalogo);



    this.ejecutarConsultaCatalogos();

  }

}
