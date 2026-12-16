import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-calif-rangos',
  templateUrl: 'calificacionRangos.html',
  standalone: true,
  imports: [SharedModule],
})
export class CalificacionRangosComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public ltipocredito: SelectItem[] = [{ label: '...', value: null }];

  public lcalificacion: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcarCalificacionRangos', 'CALIFRANGOS', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    if (this.estaVacio(this.mfiltrosigual.pk_ctipocredito)) {
      this.mostrarMensajeError('SEGMENTO REQUERIDO');
      return;
    }
    super.crearNuevo();
    this.registro.pk.ctipocredito = this.mfiltrosigual.pk_ctipocredito;
    this.registrarEtiqueta(this.registro, this.ltipocredito, 'pk.ctipocredito', 'ntipocredito');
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
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.ccalificacion', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);

    consulta.addSubquery('TgenTipoCredito', 'nombre', 'ntipocredito', 'i.pk = t.pk.ctipocredito');
    consulta.addSubquery('TgenCalificacion', 'nombre', 'ncalificacion', 'i.pk = t.pk.ccalificacion');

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

  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();

    const conBaseConComp = super.crearConsulta('TgenTipoCredito', 'Y', 't.nombre', this.mfiltros, this.mfiltrosesp);
    this.addConsultaCatalogos('TIPOCREDITO', conBaseConComp, this.ltipocredito, this.llenaListaTipoCredito, 'pk', this.componentehijo);

    const conCalif = super.crearConsulta('TgenCalificacion', 'Y', 't.nombre', this.mfiltros, this.mfiltrosesp);
    this.addConsultaCatalogos('CALIF', conCalif, this.lcalificacion, super.llenaListaCatalogo, 'pk');

    this.ejecutarConsultaCatalogos();
  }

  public llenaListaTipoCredito(pLista: any, pListaResp, campopk = 'pk', agregaRegistroVacio = true, componentehijo = null): any {
    super.llenaListaCatalogo(pLista, pListaResp, campopk, agregaRegistroVacio, componentehijo);

    componentehijo.mfiltrosigual.pk_ctipocredito = pLista[1].value;
  }

  cambiarTipoCredito(event: any): any {
    if (this.mfiltrosigual.pk_ctipocredito === undefined || this.mfiltrosigual.pk_ctipocredito === null) {
      return;
    }
    this.consultar();
  }

}
