import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-tipo-gar',
  templateUrl: 'tipoBien.html',
  standalone: true,
  imports: [SharedModule]
})
export class TipoBienComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public ltipogarantia: SelectItem[] = [{ label: '...', value: null }];

  public ltipobien: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TgarTipoBien', 'TIPOBIEN', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    if (this.estaVacio(this.mfiltros.pk_ctipogarantia)) {
      this.mostrarMensajeError('TIPO DE GARANTÍA REQUERIDA');
      return;
    }
    super.crearNuevo();
    this.registro.optlock = 0;
    this.registro.pk.ctipogarantia = this.mfiltros.pk_ctipogarantia;
    this.registrarEtiqueta(this.registro, this.ltipogarantia, 'pk.ctipogarantia', 'ntipogar');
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
    consulta.addSubquery('TgarTipoGarantia', 'nombre', 'ntipogar', 'i.pk = t.pk.ctipogarantia');

    consulta.cantidad = 50;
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

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consultaTipoGar = super.crearConsulta('TgarTipoGarantia', 'Y', 't.nombre', null, null);
    consultaTipoGar.cantidad = 50;
    this.addConsultaCatalogos('TIPOGAR', consultaTipoGar, this.ltipogarantia, this.llenaListaGar, 'pk', this.componentehijo);

    const mfiltrosTipoBien: any = { 'pk_ccatalogo': 9381 };
    const consultaTipoBien = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, mfiltrosTipoBien);
    consultaTipoBien.cantidad = 50;
    this.addConsultaCatalogos('TIPOBIEN', consultaTipoBien, this.ltipobien, super.llenaListaCatalogo, 'pk.cdetalle');

    this.ejecutarConsultaCatalogos();
  }

  public llenaListaGar(pLista: any, pListaResp, campopk = 'pk', agregaRegistroVacio = true, componentehijo = null): any {
    super.llenaListaCatalogo(pLista, pListaResp, campopk, agregaRegistroVacio, componentehijo);
    componentehijo.mfiltros.pk_ctipogarantia = pListaResp[0].pk;
  }

}
