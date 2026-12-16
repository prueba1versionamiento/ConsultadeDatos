import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { VisProductoComponent } from '../submodulos/_producto.component';
import { VisProductoMonedaComponent } from '../submodulos/_productoMoneda.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { DocTipoProductoModeloModule } from '@cima/modulos/documentos/parametros/tipoproducto/tipoProducto.module';

@Component({
  selector: 'app-cabecera',
  templateUrl: 'cabecera.html',
  standalone: true,
  imports: [SharedModule, DocTipoProductoModeloModule, VisProductoComponent, VisProductoMonedaComponent]
})
export class CabeceraComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(VisProductoComponent, { static: false })
  visProducto: VisProductoComponent;

  @ViewChild(VisProductoMonedaComponent, { static: false })
  visProductoMoneda: VisProductoMonedaComponent;

  public ltipoproductototal = []; // Contien todos los tipos de productos de todos los modulos para evitar varias consultas a la base.
  public lproducto: SelectItem[] = [{ label: '...', value: null }];
  public ltipoproducto: SelectItem[] = [{ label: '...', value: null }];


  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'PRODUCTOVISTA', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
    this.consultarCatalogos();
  }

  selectRegistro(registro: any) {
    // No existe para el padre
  }

  crearNuevo() {
    // No existe para el padre
  }

  actualizar() {
    // No existe para el padre
  }

  eliminar() {
    // No existe para el padre
  }

  cancelar() {
    // No existe para el padre
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.lconsulta = [];
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta() {
    this.fijarFiltrosConsulta();
    // Consulta datos.
    this.addConsultaPorAlias(this.visProducto.alias, this.visProducto.crearDtoConsulta());
    this.addConsultaPorAlias(this.visProductoMoneda.alias, this.visProductoMoneda.crearDtoConsulta());
  }

  private fijarFiltrosConsulta() {
    this.visProducto.fijarFiltrosConsulta(this.mfiltros.pk_cproducto, this.mfiltros.pk_ctipoproducto);
    this.visProductoMoneda.fijarFiltrosConsulta(this.mfiltros.pk_cproducto, this.mfiltros.pk_ctipoproducto);
  }

  validaFiltrosConsulta(): boolean {
    return this.visProducto.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    this.visProducto.postQuery(resp);
    this.visProductoMoneda.postQuery(resp);

    if (!this.estaVacio(this.visProducto.registro.pk.cusuario)) {
      this.visProducto.desabilita = true;
    } else {
      this.visProducto.desabilita = false;
    }
  }

  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    if (!this.visProductoMoneda.validarDepositoInicial()) {
      super.mostrarMensajeError('DEPÓSITO INICIAL TIENE QUE SER MAYOR A GASTOS DE ADMINISTRACIÓN MÁS CERTIFICADOS DE APORTACIÓN');
      return;
    }
    super.addMantenimientoPorAlias(this.visProducto.alias, this.visProducto.crearDtoMantenimiento());
    super.addMantenimientoPorAlias(this.visProductoMoneda.alias, this.visProductoMoneda.crearDtoMantenimiento());
    super.grabar();
  }

  public crearDtoMantenimiento() {
    // No existe para el padre
  }

  public postCommit(resp: any) {
    this.visProducto.postCommit(resp, this.getDtoMantenimiento(this.visProducto.alias));
    this.visProductoMoneda.postCommit(resp, this.getDtoMantenimiento(this.visProductoMoneda.alias));
    if (this.grabo) {
      this.visProducto.desabilita = true;
    }
  }

  // Filtra tipos de productos asociados a un producto.
  public filtrarTipoProducto(cproducto: any) {
    const ltipoproductoaux = [];
    this.ltipoproducto = [];
    for (const i in this.ltipoproductototal) {
      if (this.ltipoproductototal.hasOwnProperty(i)) {
        const registro: any = this.ltipoproductototal[i];
        if (registro.pk.cproducto === cproducto) {
          ltipoproductoaux.push(registro);
        }
      }
    }
    this.llenaListaCatalogo(this.ltipoproducto, ltipoproductoaux, 'pk.ctipoproducto');
    if (ltipoproductoaux.length > 0) {
      this.mfiltros.pk_ctipoproducto = ltipoproductoaux[0].pk.ctipoproducto;
      this.consultar();
    }

  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const cProd = super.crearConsulta('TgenProducto', 'Y', 't.nombre', { pk_cmodulo: 5 }, {});
    cProd.cantidad = 100;
    this.addConsultaCatalogos('PRODUCTO', cProd, this.lproducto, super.llenaListaCatalogo, 'pk.cproducto');

    const cTipoProd = super.crearConsulta('TgenTipoProducto', 'Y', 't.nombre', { pk_cmodulo: 5 }, {});
    cTipoProd.cantidad = 500;
    this.addConsultaCatalogos('TIPOPRODUCTO', cTipoProd, this.ltipoproductototal, this.llenarTipoProducto, '', this.componentehijo);

    const cBaseCalc = super.crearConsulta('TgenBaseCalculo', 'Y', 't.nombre', {}, {});
    this.addConsultaCatalogos('BASECALCULO', cBaseCalc, this.visProducto.lbasecalculo, super.llenaListaCatalogo, 'pk');

    const cFrec = super.crearConsulta('TgenFrecuencia', 'Y', 't.nombre', {}, {});
    cFrec.cantidad = 20;
    this.addConsultaCatalogos('FRECUENCIA', cFrec, this.visProducto.lfrecuencia, super.llenaListaCatalogo, 'pk');

    const cTipoCre = super.crearConsulta('TgenTipoCredito', 'Y', 't.nombre', {}, {});
    cTipoCre.cantidad = 20;
    this.addConsultaCatalogos('TIPCREDITO', cTipoCre, this.visProducto.ltipocredito, super.llenaListaCatalogo, 'pk');

    const cTipoLib = super.crearConsulta('TvisTipoLibreta', 'Y', 't.nombre', {}, {});
    cTipoLib.cantidad = 20;
    this.addConsultaCatalogos('TIPOLIBRETA', cTipoLib, this.visProducto.ltipolibreta, super.llenaListaCatalogo, 'pk');

    const cMon = super.crearConsulta('TgenMoneda', 'Y', 't.nombre', {}, {});
    this.addConsultaCatalogos('MONEDA', cMon, this.visProductoMoneda.lmoneda, super.llenaListaCatalogo, 'pk');

    this.ejecutarConsultaCatalogos();
  }

  public llenarTipoProducto(pLista: any, pListaResp, campopk, agregaRegistroVacio = true): any {
    this.componentehijo.ltipoproductototal = pListaResp;
  }

  postQueryCatalogos(resp) {
    this.visProducto.lproducto = this.lproducto;
    this.visProducto.ltipoproductototal = this.ltipoproductototal;
  }

}
