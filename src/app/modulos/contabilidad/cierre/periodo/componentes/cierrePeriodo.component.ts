import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-cierre-periodo',
  templateUrl: 'cierrePeriodo.html',
  standalone: true,
  imports: [SharedModule]
})
export class CierrePeriodoComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;
  public lmeses: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TconCierrePeriodo', 'CIERREPER', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();
  }

  crearNuevo() {
    if (this.estaVacio(this.mfiltros.pk_anio)) {
      this.mostrarMensajeError('AÑO DE CIERRE REQUERIDO');
      return;
    }
    super.crearNuevo();
    this.registro.pk.anio = this.mfiltros.pk_anio;
    this.registro.ccatalogo = 4;
    this.registro.estado = false;
  }

  // Inicia CONSULTA *********************
  consultar() {
    if (this.estaVacio(this.mfiltros.pk_anio)) {
      this.mostrarMensajeError('AÑO DE CIERRE REQUERIDO');
      return;
    }
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cmesdetalle', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'nmes', 'i.pk.ccatalogo=t.ccatalogo and i.pk.cdetalle=t.pk.cmesdetalle');
    consulta.cantidad = 15;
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

  private consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const mfiltrosDestino: any = { 'pk_ccatalogo': 4 };
    const consultaMeses = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', mfiltrosDestino, {});
    consultaMeses.cantidad = 50;
    this.addConsultaCatalogos('MESES', consultaMeses, this.lmeses, super.llenaListaCatalogo, 'pk.cdetalle');
    this.ejecutarConsultaCatalogos();
  }

}
