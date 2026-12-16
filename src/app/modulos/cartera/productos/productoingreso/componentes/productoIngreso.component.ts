import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';

import { ProductosComponent } from '../submodulos/productos/componentes/_productos.component';
import { GastosComponent } from '../submodulos/gastos/componentes/_gastos.component';
import { DesgravamenComponent } from '../submodulos/desgravamen/componentes/_desgravamen.component';
import { CargosComponent } from '../submodulos/cargos/componentes/_cargos.component';
import { FrecuenciasComponent } from '../submodulos/frecuencias/componentes/_frecuencias.component';
import { GarantiaComponent } from '../submodulos/garantias/componentes/_garantias.component';
import { DestinoFinancieroComponent } from '../submodulos/destinofinanciero/componentes/_destinofinanciero.component';
import { DestinoFondosProdComponent } from '../submodulos/destinofondosprod/componentes/_destinoFondosProd.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { AsistenciaMedicaComponent } from '../submodulos/asistenciamedica/asistenciaMedica.component';

@Component({
  selector: 'app-producto-ingreso',
  templateUrl: 'productoIngreso.html',
  standalone: true,
  imports: [SharedModule, ProductosComponent, GastosComponent, CargosComponent, DesgravamenComponent,
    FrecuenciasComponent, GarantiaComponent, DestinoFinancieroComponent, DestinoFondosProdComponent, AsistenciaMedicaComponent
  ],
})
export class ProductoIngresoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(ProductosComponent, { static: false })
  productosComponent: ProductosComponent;

  @ViewChild(GastosComponent, { static: false })
  gastosComponent: GastosComponent;

  @ViewChild(DesgravamenComponent, { static: false })
  desgravamenComponent: DesgravamenComponent;

  @ViewChild(CargosComponent, { static: false })
  cargosComponent: CargosComponent;

  @ViewChild(FrecuenciasComponent, { static: false })
  frecuenciasComponent: FrecuenciasComponent;

  @ViewChild(GarantiaComponent, { static: false })
  garantiasComponent: GarantiaComponent;

  @ViewChild(DestinoFinancieroComponent, { static: false })
  destinoFinanciero: DestinoFinancieroComponent;

  @ViewChild(DestinoFondosProdComponent, { static: false })
  destinoFondosProd: DestinoFondosProdComponent;

  @ViewChild(AsistenciaMedicaComponent, { static: false })
  asistenciaMedica: AsistenciaMedicaComponent;

  public lproducto: SelectItem[] = [{ label: '...', value: null }];
  public ltipoproductototal: any = [];
  public ltipoproducto: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'CREAPRODUCTOS', false);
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
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta() {
    this.fijarFiltrosConsulta();
    // Consulta datos.
    const conProductos = this.productosComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.productosComponent.alias, conProductos);

    const conGastos = this.gastosComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.gastosComponent.alias, conGastos);

    const conDesgravamenCabecera = this.desgravamenComponent.desgravamenCabeceraComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.desgravamenComponent.desgravamenCabeceraComponent.alias, conDesgravamenCabecera);

    const conDesgravamenDetalle = this.desgravamenComponent.desgravamenCabeceraComponent.desgravamenDetalleComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.desgravamenComponent.desgravamenCabeceraComponent.desgravamenDetalleComponent.alias, conDesgravamenDetalle);

    const conCargos = this.cargosComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.cargosComponent.alias, conCargos);

    const conFrec = this.frecuenciasComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.frecuenciasComponent.alias, conFrec);

    const conGar = this.garantiasComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.garantiasComponent.alias, conGar);

    const conDestFin = this.destinoFinanciero.crearDtoConsulta();
    this.addConsultaPorAlias(this.destinoFinanciero.alias, conDestFin);

    const conDestFondProdd = this.destinoFondosProd.crearDtoConsulta();
    this.addConsultaPorAlias(this.destinoFondosProd.alias, conDestFondProdd);

    const conAsistenciaMedica = this.asistenciaMedica.crearDtoConsulta();
    this.addConsultaPorAlias(this.asistenciaMedica.alias, conAsistenciaMedica);
  }

  private fijarFiltrosConsulta() {
    this.productosComponent.fijarFiltrosConsulta();
    this.gastosComponent.fijarFiltrosConsulta();
    this.desgravamenComponent.desgravamenCabeceraComponent.fijarFiltrosConsulta();
    this.desgravamenComponent.desgravamenCabeceraComponent.desgravamenDetalleComponent.fijarFiltrosConsulta();
    this.cargosComponent.fijarFiltrosConsulta();
    this.frecuenciasComponent.fijarFiltrosConsulta();
    this.garantiasComponent.fijarFiltrosConsulta();
    this.destinoFinanciero.fijarFiltrosConsulta();
    this.destinoFondosProd.fijarFiltrosConsulta();
    this.asistenciaMedica.fijarFiltrosConsulta();
  }

  validaFiltrosConsulta(): boolean {
    return this.productosComponent.validaFiltrosRequeridos()
      && this.gastosComponent.validaFiltrosRequeridos()
      && this.desgravamenComponent.desgravamenCabeceraComponent.validaFiltrosRequeridos()
      && this.desgravamenComponent.desgravamenCabeceraComponent.desgravamenDetalleComponent.validaFiltrosRequeridos()
      && this.cargosComponent.validaFiltrosRequeridos()
      && this.frecuenciasComponent.validaFiltrosRequeridos()
      && this.garantiasComponent.validaFiltrosRequeridos()
      && this.destinoFinanciero.validaFiltrosRequeridos()
      && this.destinoFondosProd.validaFiltrosRequeridos()
      && this.asistenciaMedica.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    this.productosComponent.postQuery(resp);
    this.gastosComponent.postQuery(resp);
    this.desgravamenComponent.desgravamenCabeceraComponent.postQuery(resp);
    this.desgravamenComponent.desgravamenCabeceraComponent.desgravamenDetalleComponent.postQuery(resp);
    this.cargosComponent.postQuery(resp);
    this.frecuenciasComponent.postQuery(resp);
    this.garantiasComponent.postQuery(resp);
    this.destinoFinanciero.postQuery(resp);
    this.destinoFondosProd.postQuery(resp);
    this.asistenciaMedica.postQuery(resp);
  }

  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento

    super.addMantenimientoPorAlias(this.productosComponent.alias, this.productosComponent.getMantenimiento(1));

    super.addMantenimientoPorAlias(this.gastosComponent.alias, this.gastosComponent.getMantenimiento(2));

    this.addMantenimientoPorAlias(this.desgravamenComponent.desgravamenCabeceraComponent.alias, this.desgravamenComponent.desgravamenCabeceraComponent.getMantenimiento(4));

    this.addMantenimientoPorAlias(this.desgravamenComponent.desgravamenCabeceraComponent.desgravamenDetalleComponent.alias, this.desgravamenComponent.desgravamenCabeceraComponent.desgravamenDetalleComponent.getMantenimiento(5));

    super.addMantenimientoPorAlias(this.cargosComponent.alias, this.cargosComponent.getMantenimiento(6));

    super.addMantenimientoPorAlias(this.frecuenciasComponent.alias, this.frecuenciasComponent.getMantenimiento(7));
    super.addMantenimientoPorAlias(this.garantiasComponent.alias, this.garantiasComponent.getMantenimiento(8));
    super.addMantenimientoPorAlias(this.destinoFinanciero.alias, this.destinoFinanciero.getMantenimiento(9));
    super.addMantenimientoPorAlias(this.destinoFondosProd.alias, this.destinoFondosProd.getMantenimiento(10));
    super.addMantenimientoPorAlias(this.asistenciaMedica.alias, this.asistenciaMedica.getMantenimiento(11));
    // para adicionar otros entity bean super.addMantenimientoPorAlias('alias',mantenimiento);  pude ser de otros componentes
    super.grabar();
  }

  public crearDtoMantenimiento() {
    // No existe para el padre
  }

  public postCommit(resp: any) {
    this.productosComponent.postCommitEntityBean(resp, this.getDtoMantenimiento(this.productosComponent.alias));
    this.gastosComponent.postCommitEntityBean(resp, this.getDtoMantenimiento(this.gastosComponent.alias));
    this.desgravamenComponent.desgravamenCabeceraComponent.postCommitEntityBean(resp, this.getDtoMantenimiento(this.desgravamenComponent.desgravamenCabeceraComponent.alias));
    this.desgravamenComponent.desgravamenCabeceraComponent.desgravamenDetalleComponent.postCommitEntityBean(resp, this.getDtoMantenimiento(this.desgravamenComponent.desgravamenCabeceraComponent.desgravamenDetalleComponent.alias));
    this.cargosComponent.postCommitEntityBean(this.getDtoMantenimiento(this.cargosComponent.alias));
    this.frecuenciasComponent.postCommitEntityBean(this.getDtoMantenimiento(this.frecuenciasComponent.alias));
    this.garantiasComponent.postCommitEntityBean(this.getDtoMantenimiento(this.garantiasComponent.alias));
    this.destinoFinanciero.postCommitEntityBean(this.getDtoMantenimiento(this.destinoFinanciero.alias));
    this.destinoFondosProd.postCommitEntityBean(this.getDtoMantenimiento(this.destinoFondosProd.alias));
    this.asistenciaMedica.postCommitEntityBean(this.getDtoMantenimiento(this.asistenciaMedica.alias));
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const mfiltrosProd: any = { pk_cmodulo: 7 };
    const consultaProd = super.crearConsulta('TgenProducto', 'Y', 't.nombre', mfiltrosProd, null);
    consultaProd.cantidad = 50;
    this.addConsultaCatalogos('PRODUCTO', consultaProd, this.lproducto, super.llenaListaCatalogo, 'pk.cproducto');

    const mfiltrosTipoProd: any = { pk_cmodulo: 7 };
    const consultaTipoProd = super.crearConsulta('TgenTipoProducto', 'Y', 't.nombre', mfiltrosTipoProd, {});
    consultaTipoProd.cantidad = 100;
    this.addConsultaCatalogos('TIPOPRODUCTO', consultaTipoProd, null, super.llenaListaCatalogo, 'pk.cproducto');

    const consultaBaseCal = super.crearConsulta('TgenBaseCalculo', 'Y', 't.nombre', {}, {});
    consultaBaseCal.cantidad = 50;
    this.addConsultaCatalogos('BASECALCULO', consultaBaseCal, this.productosComponent.lbasecalculo, super.llenaListaCatalogo, 'pk');

    const consultaFrec = super.crearConsulta('TgenFrecuencia', 'Y', 't.nombre', {}, {});
    consultaFrec.cantidad = 50;
    this.addConsultaCatalogos('FRECUENCIA', consultaFrec, this.productosComponent.lfrecuenciainteres, super.llenaListaCatalogo, 'pk');

    const consultaOrigFond = super.crearConsulta('TcarOrigenFondos', 'Y', 't.nombre', {}, {});
    consultaOrigFond.cantidad = 50;
    this.addConsultaCatalogos('ORIGENFONDOS', consultaOrigFond, this.productosComponent.lorigenfondos, super.llenaListaCatalogo, 'pk');

    const consultaDesFomd = super.crearConsulta('TcarDestinoFondos', 'Y', 't.nombre', {}, {});
    consultaDesFomd.cantidad = 50;
    this.addConsultaCatalogos('DESTINOFONDOS', consultaDesFomd, this.productosComponent.ldestinofondos, super.llenaListaCatalogo, 'pk');

    const consultaTipoCredito = super.crearConsulta('TgenTipoCredito', 'Y', 't.nombre', {}, {});
    consultaTipoCredito.cantidad = 50;
    this.addConsultaCatalogos('TIPCREDITO', consultaTipoCredito, this.productosComponent.ltipocredito, super.llenaListaCatalogo, 'pk');

    const conGrpTipoCredito = super.crearConsulta('TgenGrupoTipoCredito', 'Y', 't.nombre', {}, {});
    conGrpTipoCredito.cantidad = 50;
    this.addConsultaCatalogos('GRPCREDITO', conGrpTipoCredito, this.productosComponent.lgrupotipocredito, super.llenaListaCatalogo, 'pk');

    const consultaMoneda = super.crearConsulta('TgenMoneda', 'Y', 't.nombre', {}, {});
    consultaMoneda.cantidad = 50;
    this.addConsultaCatalogos('MONEDA', consultaMoneda, this.gastosComponent.lmoneda, super.llenaListaCatalogo, 'pk');

    const mfiltroSaldo: any = { cmodulo: 7, ctiposaldo: 'GLI' };
    const consultaSaldo = super.crearConsulta('TmonSaldo', 'Y', 't.nombre', mfiltroSaldo, {});
    consultaSaldo.cantidad = 50;
    this.addConsultaCatalogos('SALDO', consultaSaldo, this.gastosComponent.lsaldo, super.llenaListaCatalogo, 'pk');


    const mfiltroSaldoCargo: any = { cmodulo: 7, ctiposaldo: 'CXC' };
    const consultaSaldoCargo = super.crearConsulta('TmonSaldo', 'Y', 't.nombre', mfiltroSaldoCargo, {});
    consultaSaldoCargo.cantidad = 50;
    this.addConsultaCatalogos('SALDOCARGO', consultaSaldoCargo, null, null);


    const consultaTabla = super.crearConsulta('TcarTipoTablaAmortizacion', 'Y', 't.nombre', {}, {});
    this.addConsultaCatalogos('TABLA', consultaTabla, this.productosComponent.ltabla, super.llenaListaCatalogo, 'pk');

    const consultaTipoGar = super.crearConsulta('TgarTipoGarantia', 'Y', 't.pk', {}, {});
    this.addConsultaCatalogos('TIPOGAR', consultaTipoGar, this.garantiasComponent.ltiposgarantia, super.llenaListaCatalogo, 'pk');

    const consultaDestFin = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 9366 }, {});
    consultaDestFin.cantidad = 100;
    this.addConsultaPorAlias('DESTINOFINAN', consultaDestFin);
    this.addConsultaCatalogos('DESTINOFINAN', consultaDestFin, this.destinoFinanciero.ldestinofinanciero, super.llenaListaCatalogo, 'pk.cdetalle');

    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos(resp) {
    this.llenaListaCatalogo(this.cargosComponent.lmoneda, resp.MONEDA, 'pk');
    this.llenaListaCatalogo(this.frecuenciasComponent.lfrecuenciainteres, resp.FRECUENCIA, 'pk');
    this.ltipoproductototal = resp.TIPOPRODUCTO;

    if (resp.SALDOCARGO) {
      this.gastosComponent.lsaldo = [{ label: '...', value: null }];
      resp.SALDOCARGO.forEach((item) => {
        this.cargosComponent.lsaldo.push({ label: item.pk + ' - ' + item.nombre, value: item.pk });
      });
    }
  }


  limpiar() {
    this.ltipoproducto = [];
    this.mfiltros.pk_ctipoproducto = null;
    this.productosComponent.mfiltros.pk_cproducto = 0;
    this.gastosComponent.mfiltros.pk_cproducto = 0;
    this.desgravamenComponent.desgravamenCabeceraComponent.mfiltros.pk_cproducto = 0;
    this.desgravamenComponent.desgravamenCabeceraComponent.desgravamenDetalleComponent.mfiltros.pk_cproducto = 0;
    this.frecuenciasComponent.mfiltros.pk_cproducto = 0;
    this.garantiasComponent.mfiltros.pk_cproducto = 0;
    this.destinoFinanciero.mfiltros.pk_cproducto = 0;
    this.destinoFondosProd.mfiltros.pk_cproducto = 0;
    this.asistenciaMedica.mfiltros.pk_cproducto = 0;
    this.consultar();
  }

  cambiarTipoProducto(event: any): any {
    if (this.mfiltros.pk_cproducto === undefined || this.mfiltros.pk_cproducto === null) {
      this.limpiar();
      return;
    }
    this.fijarListaTipoProducto(this.mfiltros.pk_cproducto);
  }

  fijarListaTipoProducto(cproducto: any) {
    this.ltipoproducto = [];
    //  this.ltipoproducto.push({ label: '...', value: null });
    for (const i in this.ltipoproductototal) {
      if (this.ltipoproductototal.hasOwnProperty(i)) {
        const reg: any = this.ltipoproductototal[i];
        if (reg !== undefined && reg.value !== null && reg.pk.cproducto === Number(cproducto)) {
          this.ltipoproducto.push({ label: reg.nombre, value: reg.pk.ctipoproducto });
        }
      }
    }

    this.mfiltros.ctipoproducto = null;
    if (this.ltipoproducto.length <= 0) {
      this.ltipoproducto.push({ label: '...', value: null });
    } else {
      this.llenaListaTipoProducto(this.ltipoproducto, this.componentehijo);
    }

  }

  public llenaListaTipoProducto(pLista: any, componentehijo = null) {
    if (pLista.length === 0) {
      this.mfiltros.pk_ctipoproducto = null;
      this.ltipoproducto = [];
      this.mostrarMensajeError('NO EXISTE DATOS DE TIPO PRODUCTO PARA EL PRODUCTO SELECCIONADO');
      return;
    }

    this.mfiltros.pk_ctipoproducto = pLista[0].value;
    this.productosComponent.mfiltros.pk_cproducto = componentehijo.mfiltros.pk_cproducto;
    this.productosComponent.mfiltros.pk_ctipoproducto = pLista[0].value;

    this.gastosComponent.mfiltros.pk_cproducto = componentehijo.mfiltros.pk_cproducto;
    this.gastosComponent.mfiltros.pk_ctipoproducto = pLista[0].value;

    this.desgravamenComponent.desgravamenCabeceraComponent.mfiltros.pk_cproducto = componentehijo.mfiltros.pk_cproducto;
    this.desgravamenComponent.desgravamenCabeceraComponent.mfiltros.pk_ctipoproducto = pLista[0].value;

    this.desgravamenComponent.desgravamenCabeceraComponent.desgravamenDetalleComponent.mfiltros.pk_cproducto = componentehijo.mfiltros.pk_cproducto;
    this.desgravamenComponent.desgravamenCabeceraComponent.desgravamenDetalleComponent.mfiltros.pk_ctipoproducto = pLista[0].value;

    this.cargosComponent.mfiltros.pk_cproducto = componentehijo.mfiltros.pk_cproducto;
    this.cargosComponent.mfiltros.pk_ctipoproducto = pLista[0].value;

    this.frecuenciasComponent.mfiltros.pk_cproducto = componentehijo.mfiltros.pk_cproducto;
    this.frecuenciasComponent.mfiltros.pk_ctipoproducto = pLista[0].value;

    this.garantiasComponent.mfiltros.pk_cproducto = componentehijo.mfiltros.pk_cproducto;
    this.garantiasComponent.mfiltros.pk_ctipoproducto = pLista[0].value;

    this.destinoFinanciero.mfiltros.pk_cproducto = componentehijo.mfiltros.pk_cproducto;
    this.destinoFinanciero.mfiltros.pk_ctipoproducto = pLista[0].value;

    this.asistenciaMedica.mfiltros.pk_cproducto = componentehijo.mfiltros.pk_cproducto;
    this.asistenciaMedica.mfiltros.pk_ctipoproducto = pLista[0].value;

    this.mostrar(null);
    this.consultar();
  }


  mostrar(event: any): any {
    if (this.mfiltros.pk_cproducto === undefined || this.mfiltros.pk_ctipoproducto === null) {
      return;
    }
    this.productosComponent.mfiltros.pk_cmodulo = 7;
    this.productosComponent.mfiltros.pk_cproducto = this.mfiltros.pk_cproducto;
    this.productosComponent.mfiltros.pk_ctipoproducto = this.mfiltros.pk_ctipoproducto;

    this.gastosComponent.mfiltros.pk_cmodulo = 7;
    this.gastosComponent.mfiltros.pk_cproducto = this.mfiltros.pk_cproducto;
    this.gastosComponent.mfiltros.pk_ctipoproducto = this.mfiltros.pk_ctipoproducto;

    this.desgravamenComponent.desgravamenCabeceraComponent.mfiltros.pk_cmodulo = 7;
    this.desgravamenComponent.desgravamenCabeceraComponent.mfiltros.pk_cproducto = this.mfiltros.pk_cproducto;
    this.desgravamenComponent.desgravamenCabeceraComponent.mfiltros.pk_ctipoproducto = this.mfiltros.pk_ctipoproducto;

    this.cargosComponent.mfiltros.pk_cmodulo = 7;
    this.cargosComponent.mfiltros.pk_cproducto = this.mfiltros.pk_cproducto;
    this.cargosComponent.mfiltros.pk_ctipoproducto = this.mfiltros.pk_ctipoproducto;

    this.desgravamenComponent.desgravamenCabeceraComponent.desgravamenDetalleComponent.mfiltros.pk_cmodulo = 7;
    this.desgravamenComponent.desgravamenCabeceraComponent.desgravamenDetalleComponent.mfiltros.pk_cproducto = this.mfiltros.pk_cproducto;
    this.desgravamenComponent.desgravamenCabeceraComponent.desgravamenDetalleComponent.mfiltros.pk_ctipoproducto = this.mfiltros.pk_ctipoproducto;

    this.frecuenciasComponent.mfiltros.pk_cmodulo = 7;
    this.frecuenciasComponent.mfiltros.pk_cproducto = this.mfiltros.pk_cproducto;
    this.frecuenciasComponent.mfiltros.pk_ctipoproducto = this.mfiltros.pk_ctipoproducto;

    this.garantiasComponent.mfiltros.pk_cmodulo = 7;
    this.garantiasComponent.mfiltros.pk_cproducto = this.mfiltros.pk_cproducto;
    this.garantiasComponent.mfiltros.pk_ctipoproducto = this.mfiltros.pk_ctipoproducto;

    this.destinoFinanciero.mfiltros.pk_cmodulo = 7;
    this.destinoFinanciero.mfiltros.pk_cproducto = this.mfiltros.pk_cproducto;
    this.destinoFinanciero.mfiltros.pk_ctipoproducto = this.mfiltros.pk_ctipoproducto;

    this.destinoFondosProd.mfiltros.pk_cmodulo = 7;
    this.destinoFondosProd.mfiltros.pk_cproducto = this.mfiltros.pk_cproducto;
    this.destinoFondosProd.mfiltros.pk_ctipoproducto = this.mfiltros.pk_ctipoproducto;

    this.asistenciaMedica.mfiltros.pk_cmodulo = 7;
    this.asistenciaMedica.mfiltros.pk_cproducto = this.mfiltros.pk_cproducto;
    this.asistenciaMedica.mfiltros.pk_ctipoproducto = this.mfiltros.pk_ctipoproducto;

    this.consultar();
  }
}
