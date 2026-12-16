import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { PerfilBandaComponent } from './_perfilBanda.component';
import { SelectItem } from 'primeng/api';
import { PerfilTipoSaldoComponent } from './_perfilTiposaldo.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-car-perfiles-cont',
  templateUrl: 'perfilesContables.html',
  standalone: true,
  imports: [SharedModule, PerfilBandaComponent, PerfilTipoSaldoComponent],
})
export class PerfilesContablesComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(PerfilBandaComponent, { static: true })
  perfilBanda: PerfilBandaComponent;

  @ViewChild(PerfilTipoSaldoComponent, { static: true })
  perfilTiposaldo: PerfilTipoSaldoComponent;

  public ltipocredito: SelectItem[] = [{ label: '...', value: null }];

  public lestadoope: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'PERFILESCONTABLES', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    this.perfilBanda.componenteprincipal = this.componentehijo;
    this.perfilTiposaldo.componenteprincipal = this.componentehijo;

    super.init(this.formFiltros);
    this.consultarCatalogos();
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
  }

  public selectRegistro(registro: any) {
  }

  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta() {
    this.fijarFiltrosConsulta();

    const conPerfilBanda = this.perfilBanda.crearDtoConsulta();
    this.addConsultaPorAlias(this.perfilBanda.alias, conPerfilBanda);

    const conPerfilTiposaldo = this.perfilTiposaldo.crearDtoConsulta();
    this.addConsultaPorAlias(this.perfilTiposaldo.alias, conPerfilTiposaldo);
  }

  private fijarFiltrosConsulta() {
    this.perfilBanda.mfiltros.pk_ctipocredito = this.mfiltros.pk_ctipocredito;
    this.perfilBanda.fijarFiltrosConsulta();

    this.perfilTiposaldo.mfiltros.pk_ctipocredito = this.mfiltros.pk_ctipocredito;
    this.perfilTiposaldo.fijarFiltrosConsulta();
  }

  validaFiltrosConsulta(): boolean {
    return this.perfilBanda.validaFiltrosRequeridos() && this.perfilTiposaldo.validaFiltrosRequeridos();
  }

  public postQuery(resp: any) {
    this.perfilBanda.postQuery(resp);
    this.perfilTiposaldo.postQuery(resp);
  }

  grabar(): void {
    this.lmantenimiento = [];
    super.addMantenimientoPorAlias(this.perfilBanda.alias, this.perfilBanda.getMantenimiento(1));
    super.addMantenimientoPorAlias(this.perfilTiposaldo.alias, this.perfilTiposaldo.getMantenimiento(2));

    super.grabar();
  }

  public crearDtoMantenimiento() {

  }

  public postCommit(resp: any) {
    this.perfilBanda.postCommitEntityBean(resp, this.getDtoMantenimiento(this.perfilBanda.alias));
    this.perfilTiposaldo.postCommitEntityBean(resp, this.getDtoMantenimiento(this.perfilTiposaldo.alias));
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consultaTipoCredito = super.crearConsulta('TgenTipoCredito', 'Y', 't.nombre', null, null);
    consultaTipoCredito.cantidad = 50;
    this.addConsultaCatalogos('TIPOCREDITO', consultaTipoCredito, this.ltipocredito, this.llenaListaTipoCredito, 'pk', this.componentehijo);

    const consultaEstadoope = super.crearConsulta('TcarEstadoOperacion', 'Y', 't.nombre', null, null);
    consultaEstadoope.cantidad = 50;
    this.addConsultaCatalogos('ESTADOOPE', consultaEstadoope, this.lestadoope, super.llenaListaCatalogo, 'pk', this.componentehijo);

    const consultaEstadocre = super.crearConsulta('TcarEstatus', 'Y', 't.nombre', null, null);
    consultaEstadoope.cantidad = 50;
    this.addConsultaCatalogos('ESTADOCRE', consultaEstadocre, this.perfilBanda.lestadocre, super.llenaListaCatalogo, 'pk', this.componentehijo);


    const mfiltroSaldo: any = { 'pk': 'CAP-CAR' };
    const consTmonsaldo = super.crearConsulta('TmonSaldo', 'Y', 't.nombre', mfiltroSaldo, null);
    consTmonsaldo.cantidad = 1;
    this.addConsultaCatalogos('TMONSALDO', consTmonsaldo, null, null, 'pk');

    this.ejecutarConsultaCatalogos();
  }

  public llenaListaTipoCredito(pLista: any, pListaResp, campopk = 'pk', agregaRegistroVacio = true, componentehijo = null): any {
    super.llenaListaCatalogo(pLista, pListaResp, campopk, agregaRegistroVacio, componentehijo);
    componentehijo.mfiltros.pk_ctipocredito = pListaResp[0].pk;
  }

  public postQueryCatalogos(resp) {
    if (resp.TMONSALDO.length > 0) {
      this.perfilBanda.mcampos.ccontableperfil = resp.TMONSALDO[0].codigocontable;
    }
    if (this.ltipocredito.length > 1) {
      this.mfiltros.pk_ctipocredito = this.ltipocredito[1].value;
    }
  }
}
