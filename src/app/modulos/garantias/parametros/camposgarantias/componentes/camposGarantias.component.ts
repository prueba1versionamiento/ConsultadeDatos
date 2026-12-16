import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovCatalogosDetalleComponent } from '../../../../generales/lov/catalogosdetalle/componentes/lov.catalogosDetalle.component';
import { SelectItem } from 'primeng/api';
import { LovCatalogosComponent } from '../../../../generales/lov/catalogos/componentes/lov.catalogos.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-tipo-gar-campo',
  templateUrl: 'camposGarantias.html',
  standalone: true,
  imports: [SharedModule, LovCatalogosDetalleComponent, LovCatalogosComponent],
})
export class CamposGarantiasComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovCatalogosDetalleComponent, { static: false })
  private lovCatalogosDetalle: LovCatalogosDetalleComponent;

  @ViewChild(LovCatalogosComponent, { static: false })
  private lovCatalogos: LovCatalogosComponent;

  public ltipogarantia: SelectItem[] = [{ label: '...', value: null }];

  public ltiposbien = [];

  public ltipobien: SelectItem[] = [{ label: '...', value: null }];

  public lcampos: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TgarTipoBienCampo', 'TIPOBIENCAMPO', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();
  }

  ngAfterViewInit() {
    this.lovCatalogosDetalle.mdesabilitaFiltros['pk_ccatalogo'] = true;
    this.lovCatalogosDetalle.mfiltros.pk_ccatalogo = 6;
  }

  crearNuevo() {
    if (this.estaVacio(this.mfiltros.ctipogarantia)) {
      this.mostrarMensajeError('TIPO DE GARANTÍA REQUERIDA');
      return;
    }
    if (this.estaVacio(this.mfiltros.ctipobien)) {
      this.mostrarMensajeError('TIPO DE BIEN REQUERIDO');
      return;
    }
    super.crearNuevo();
    this.registro.ctipogarantia = this.mfiltros.ctipogarantia;
    this.registro.ctipobien = this.mfiltros.ctipobien;
    this.registrarEtiqueta(this.registro, this.ltipogarantia, 'ctipogarantia', 'ntipogar');
    this.registrarEtiqueta(this.registro, this.ltipobien, 'ctipobien', 'ntipobien');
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.orden', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgarTipoGarantia', 'nombre', 'ntipogar', 'i.pk = t.ctipogarantia');
    consulta.addSubquery('TgarTipoBien', 'nombre', 'ntipobien', 'i.pk.ctipogarantia = t.ctipogarantia and i.pk.ctipobien = t.ctipobien');
    consulta.addSubquery('TgenCatalogo', 'nombre', 'ncatalogo', 'i.pk = t.ccatalogo');
    consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'ntipodato', 'i.pk.ccatalogo = t.tipodatoccatalogo and i.pk.cdetalle = t.tipodatocdetalle');

    consulta.cantidad = 30;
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

  /**Muestra lov de catalogos detalle */
  mostrarLovTipodato(): void {
    if (!this.lovCatalogosDetalle.consulto) {
      this.lovCatalogosDetalle.consultar();
    }
    this.lovCatalogosDetalle.showDialog();
  }

  /**Retorno de lov de catalogos detalle */
  fijarLovTipodatoSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.tipodatoccatalogo = reg.registro.pk.ccatalogo;
      this.registro.tipodatocdetalle = reg.registro.pk.cdetalle;
      this.registro.mdatos.ntipodato = reg.registro.nombre;
      if (this.registro.tipodatocdetalle !== 5) {
        this.registro.ccatalogo = null;
        this.registro.mdatos.ncatalogo = null;
        this.registro.longitud = null;
      }
    }
  }

  /**Muestra lov de catalogos */
  mostrarLovCatalogos(): void {
    this.lovCatalogos.showDialog();
  }

  /**Retorno de lov de catalogos. */
  fijarLovCatalogosSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.ccatalogo = reg.registro.pk;
      this.registro.mdatos.ncatalogo = reg.registro.nombre;
    }
  }

  cambiaTipoGarantia() {
    this.llenatipoBien(this.mfiltros.ctipogarantia);
  }

  llenatipoBien(ctipogarantia: string) {
    while (this.ltipobien.length > 0) {
      this.ltipobien.pop();
    }
    this.ltipobien.push({ label: '...', value: null });

    if (this.ltiposbien.length <= 0) {
      this.mfiltros.ctipobien = null;
      return;
    }
    this.ltiposbien.filter((item: any) => item.pk.ctipogarantia === ctipogarantia).forEach((item: any) => {
      this.ltipobien.push({ label: item.nombre, value: item.pk.ctipobien });
    });
    this.mfiltros.ctipobien = null;
    if (this.ltipobien.length > 1) {
      this.mfiltros.ctipobien = this.ltipobien[1].value;
      this.consultar();
    }
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consultaTipogar = super.crearConsulta('TgarTipoGarantia', 'Y', 't.nombre', null, null);
    consultaTipogar.cantidad = 50;
    this.addConsultaCatalogos('TIPOGAR', consultaTipogar, this.ltipogarantia, this.llenaListaGar, 'pk', this.componentehijo);

    const consultaTipoBean = super.crearConsulta('TgarTipoBien', 'Y', 't.nombre', null, null);
    consultaTipoBean.cantidad = 50;
    this.addConsultaCatalogos('TIPOBIEN', consultaTipoBean, null, this.llenaListaTipoBien, 'ctipobien', this.componentehijo);

    this.ejecutarConsultaCatalogos();
  }

  public llenaListaGar(pLista: any, pListaResp, campopk = 'pk', agregaRegistroVacio = true, componentehijo = null): any {
    super.llenaListaCatalogo(pLista, pListaResp, campopk, agregaRegistroVacio, componentehijo);
    componentehijo.mfiltros.ctipogarantia = pLista[1].value;
  }

  public llenaListaTipoBien(pLista: any, pListaResp, campopk = 'pk', agregaRegistroVacio = true, componentehijo = null): any {
    componentehijo.ltiposbien = pListaResp;
    componentehijo.llenatipoBien(componentehijo.mfiltros.ctipogarantia);
  }

}
