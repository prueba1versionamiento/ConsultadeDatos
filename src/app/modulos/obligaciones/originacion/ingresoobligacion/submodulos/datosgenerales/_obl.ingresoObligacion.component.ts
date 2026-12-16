import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';


@Component({
  selector: 'app-ingreso-obligacion',
  template: '',
  standalone: true
})
export class OblIngresoObligacionComponent extends BaseComponent implements OnInit, AfterViewInit {

  public lproductototal: any[];
  public ltipoproductototal: any = []; // Contien todos los tipos de productos de todos los modulos para evitar varias consultas a la base.
  public lproducto: SelectItem[] = [{ label: '...', value: null }];

  public ltipoproducto: SelectItem[] = [{ label: '...', value: null }];
  public lbasecalculo: SelectItem[] = [{ label: '...', value: null }];
  public linstitucionfinanciera: SelectItem[] = [{ label: '...', value: null }];
  public lmoneda: SelectItem[] = [{ label: '...', value: null }];
  public lfrecuencias: SelectItem[] = [{ label: '...', value: null }];
  public lformapago: SelectItem[] = [{ label: '...', value: null }];
  public ldestinocredito: SelectItem[] = [{ label: '...', value: null }];
  public ltipoobligacion: SelectItem[] = [{ label: '...', value: null }];
  public tasamaxima: number = 0;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ToblOperacion', 'TOBLOPERACION', true, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
    this.mcampos.fingreso = this.integerToDate(Number(this.appService.dtoServicios.mradicacion.fcontable) + 1);
    this.mcampos.camposfecha.fvencimiento = null;
    this.registro.fvigencia = this.appService.dtoServicios.mradicacion.fcontable;
    this.registro.cmodulo = 42;
    this.registro.cpersona = 0;
    this.registro.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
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
    this.ltipoproducto = [];
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************

  consultar() {
    // La consulta se hace desde el componente padre.
  }

  public crearDtoConsulta(): Consulta {
    const consulta = super.crearConsulta(this.entityBean, 'N', '', this.mfiltros, this.mfiltrosesp);
    consulta.cantidad = 100;
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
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
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();

    const mfiltrosProd: any = { pk_cmodulo: 42, activo: true };
    const consultaProd = super.crearConsulta('TgenProducto', 'Y', 't.nombre', mfiltrosProd, null);
    consultaProd.cantidad = 50;
    this.addConsultaCatalogos('PRODUCTO', consultaProd, this.lproducto, super.llenaListaCatalogo, 'pk.cproducto');

    const mfiltrosTipoProd: any = { pk_cmodulo: 42, activo: true };
    const consultaTipoProd = super.crearConsulta('TgenTipoProducto', 'Y', 't.pk.ctipoproducto', mfiltrosTipoProd, {});
    consultaTipoProd.cantidad = 100;
    this.addConsultaCatalogos('TIPOPRODUCTO', consultaTipoProd, this.ltipoproducto, this.llenarTipoProducto, 'pk.ctipoproducto');

    const consultaTipoInversion = super.crearConsulta('ToblInstitucionFinanciera', 'Y', 't.nombre', {}, {});
    consultaTipoInversion.cantidad = 100;
    this.addConsultaCatalogos('INSTITUCIONFINANCIERA', consultaTipoInversion, this.linstitucionfinanciera, super.llenaListaCatalogo, 'pk');

    const consultaBaseCalculo = super.crearConsulta('TgenBaseCalculo', 'Y', 't.pk', {}, {});
    consultaBaseCalculo.cantidad = 100;
    this.addConsultaCatalogos('BASECALCULO', consultaBaseCalculo, this.lbasecalculo, super.llenaListaCatalogo, 'pk');

    const consultaMoneda = super.crearConsulta('TgenMoneda', 'Y', 't.nombre', {}, {});
    consultaMoneda.cantidad = 10;
    this.addConsultaCatalogos('MONEDA', consultaMoneda, this.lmoneda, super.llenaListaCatalogo, 'pk');

    const consultaFrecuencia = super.crearConsulta('TgenFrecuencia', 'Y', 't.nombre', {}, {});
    consultaFrecuencia.cantidad = 20;
    this.addConsultaCatalogos('FRECUENCIAS', consultaFrecuencia, this.lfrecuencias, super.llenaListaCatalogo, 'pk');

    const consultaFormaPago = super.crearConsulta('ToblFormaDePago', 'Y', 't.nombre', {}, {});
    consultaFormaPago.cantidad = 20;
    this.addConsultaCatalogos('FORMADEPAGO', consultaFormaPago, this.lformapago, super.llenaListaCatalogo, 'pk');

    const consultaDestinoCredito = super.crearConsulta('ToblDestinoCredito', 'Y', 't.nombre', {}, {});
    consultaDestinoCredito.cantidad = 20;
    this.addConsultaCatalogos('DESTINOCREDITO', consultaDestinoCredito, this.ldestinocredito, super.llenaListaCatalogo, 'pk');

    const consultaTipoObligacion = super.crearConsulta('ToblTipoObligacion', 'Y', 't.nombre', {}, {});
    consultaTipoObligacion.cantidad = 20;
    this.addConsultaCatalogos('TIPOOBLIGACION', consultaTipoObligacion, this.ltipoobligacion, super.llenaListaCatalogo, 'pk');

    this.ejecutarConsultaCatalogos();
  }

  public llenarTipoProducto(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
    this.ltipoproducto = [{ label: '...', value: null }];
  }

  postQueryCatalogos(resp) {
    if (!this.estaVacio(resp.TIPOPRODUCTO)) {
      this.ltipoproductototal = resp.TIPOPRODUCTO;
    }
    if (!this.estaVacio(resp.PRODUCTO)) {
      this.lproductototal = resp.PRODUCTO;
    }
  }

  cambiarTipoProducto(cproducto: any) {
    let ttp: any;
    this.ltipoproducto = this.ltipoproductototal.filter(o => { return o.pk.cproducto == cproducto.value })
      .map(o => { return { label: o.nombre, value: o.pk.ctipoproducto } });

    ttp = (this.ltipoproducto.length == 0) ? undefined : this.ltipoproducto[0];
    this.manejaProductoObligaciones(ttp);
  }

  private manejaProductoObligaciones(toblproducto: any) {
    if (toblproducto === undefined) {
      this.registro.ctipoproducto = null;
    }
    this.registro.ctipoproducto = toblproducto.pk.ctipoproducto;
  }

}
