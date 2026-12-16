import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-transaccion',
  templateUrl: 'transaccion.html',
  standalone: true,
  imports: [SharedModule]
})
export class TransaccionComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public lmodulos: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TgenTransaccion', 'TRANSACCION', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();
  }


  crearNuevo() {
    if (this.estaVacio(this.mfiltros.pk_cmodulo)) {
      this.mostrarMensajeError('MÓDULO REQUERIDO');
      return;
    }
    super.crearNuevo();
    this.registro.pk.cmodulo = this.mfiltros.pk_cmodulo;
    this.registro.optlock = 0;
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp);
    consulta.cantidad = 50;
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

  cambiarModulo(event: any): any {
    if (this.mfiltros.pk_cmodulo === undefined || this.mfiltros.pk_cmodulo === null) {
      return;
    }
    this.consultar();
  }

  consultarCatalogos(): any {
    const consultamod = super.crearConsulta('TgenModulo', 'Y', 't.nombre', {}, {});
    consultamod.cantidad = 100;
    this.addConsultaCatalogos('MODULOS', consultamod, this.lmodulos, this.llenaListaCatalogo, 'pk');

    this.ejecutarConsultaCatalogos();
  }
}
