import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { DividerModule } from 'primeng/divider';

@Component({
  selector: 'app-ind-estado-car-fven',
  templateUrl: 'indiceEstadoCarteraxFven.html',
  standalone: true,
  imports: [SharedModule, JasperModule, DividerModule],
})
export class IndiceEstadoCarteraxFvenComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('reporte', { static: false })
  public jasper: JasperComponent;

  public lcarterasuctotal = [];

  public lcarterasucvigente = [];

  public lcarterasucvencida = [];

  public lcarterasuctotaldatos = [];

  public lcarterasuctotaldatosejecutivo = [];

  public msumtotalsuc = {};

  public msumvigentesuc = {};

  public msumvencidosuc = {};



  public lcarteraejetotal = [];

  public lcarteraejevigente = [];

  public lcarteraejevencida = [];

  public msumtotaleje = {};

  public msumvigenteeje = {};

  public msumvencidoeje = {};

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'INDICEATRASO', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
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
    this.rqConsulta.mdatos.CODIGOCONSULTA = 'INDICEESTADOCARTERAXFVEN';
    super.consultar();
  }

  public fijarFiltrosConsulta() {
    // No existe para la consulta de tabla amortizacion
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);

    if (resp.cod !== 'OK') {
      return;
    }
    this.lcarterasuctotal = resp.INDICESUCTOTAL;
    this.lcarterasucvigente = resp.INDICESUCVIGENTE;
    this.lcarterasucvencida = resp.INDICESUCVENCIDO;

    this.generarListaGlobal();
    this.calculaCarteraTotSuc();
    this.calculaCarteraVigSuc();
    this.calculaCarteraVenSuc();

    this.lcarteraejetotal = resp.INDICEEJETOTAL;
    this.lcarteraejevigente = resp.INDICEEJEVIGENTE;
    this.lcarteraejevencida = resp.INDICEEJEVENCIDO;

    this.generarListaGlobalEjecutivo();
    this.calculaCarteraTotEje();
    this.calculaCarteraVigEje();
    this.calculaCarteraVenEje();
  }

  // Inicia MANTENIMIENTO *********************
  grabar(): void {

  }

  //Generar una lista global por sucursal
  public generarListaGlobal() {
    this.lcarterasuctotaldatos = this.lcarterasuctotal.map((cartera, i) => {
      cartera.sucvigente = this.lcarterasucvigente[i];
      cartera.sucvencida = this.lcarterasucvencida[i];
      return cartera;
    });
  }

  //Generar una lista global por ejecutivo
  public generarListaGlobalEjecutivo() {
    this.lcarterasuctotaldatosejecutivo = this.lcarteraejetotal.map((cartera, i) => {
      cartera.sucvigente = this.lcarteraejevigente[i];
      cartera.sucvencida = this.lcarteraejevencida[i];
      return cartera;
    });

  }

  // Calculo indicadores por susursal
  public calculaCarteraTotSuc() {
    let totnumsocios = 0;
    let totmonto = 0;
    let totpromsocios = 0;

    let totporcsocios = 0;
    let totporcmonto = 0;

    for (const i in this.lcarterasuctotal) {
      if (this.lcarterasuctotal.hasOwnProperty(i)) {
        const item = this.lcarterasuctotal[i];
        totnumsocios = totnumsocios + item['numsocios'];
        totmonto = totmonto + item['monto'];
        totpromsocios = totpromsocios + item['promediosocio'];
      }
    }

    for (const i in this.lcarterasuctotal) {
      if (this.lcarterasuctotal.hasOwnProperty(i)) {
        const item = this.lcarterasuctotal[i];
        const factor = Math.pow(10, 2);

        const porcsocios = Math.round((item['numsocios'] / totnumsocios) * 100 * factor) / factor;
        totporcsocios = totporcsocios + porcsocios;
        item['porcsocios'] = porcsocios;

        const porcmonto = Math.round((item['monto'] / totmonto) * 100 * factor) / factor;
        totporcmonto = totporcmonto + porcmonto;
        item['porcmonto'] = porcmonto;
      }
    }
    totporcsocios = Math.round(totporcsocios);
    totporcmonto = Math.round(totporcmonto);

    this.msumtotalsuc['totpromsocios'] = totpromsocios;
    this.msumtotalsuc['totnumsocios'] = totnumsocios;
    this.msumtotalsuc['totporcsocios'] = totporcsocios;
    this.msumtotalsuc['totmonto'] = totmonto;
    this.msumtotalsuc['totporcmonto'] = totporcmonto;
  }

  public calculaCarteraVigSuc() {
    let totnumsocios = 0;
    let totmonto = 0;
    const factor = Math.pow(10, 2);

    for (const i in this.lcarterasucvigente) {
      if (this.lcarterasucvigente.hasOwnProperty(i)) {
        const item = this.lcarterasucvigente[i];
        totnumsocios = totnumsocios + item['numsocios'];
        totmonto = totmonto + item['monto'];
      }
    }

    for (const i in this.lcarterasucvigente) {
      if (this.lcarterasucvigente.hasOwnProperty(i)) {
        const item = this.lcarterasucvigente[i];
        const itemSucursal = this.buscarItemPorSucursal(item['csucursal']);

        const porcsocios = Math.round((item['numsocios'] / itemSucursal['numsocios']) * 100 * factor) / factor;
        item['porcsocios'] = porcsocios;

        const porcmonto = Math.round((item['monto'] / itemSucursal['monto']) * 100 * factor) / factor;
        item['porcmonto'] = porcmonto;
      }
    }
    const totporcsocios = Math.round((totnumsocios / this.msumtotalsuc['totnumsocios']) * 100 * factor) / factor;
    const totporcmonto = Math.round((totmonto / this.msumtotalsuc['totmonto']) * 100 * factor) / factor;

    this.msumvigentesuc['totnumsocios'] = totnumsocios;
    this.msumvigentesuc['totporcsocios'] = totporcsocios;
    this.msumvigentesuc['totmonto'] = totmonto;
    this.msumvigentesuc['totporcmonto'] = totporcmonto;
  }

  public calculaCarteraVenSuc() {
    let totnumsocios = 0;
    let totmonto = 0;
    const factor = Math.pow(10, 2);

    for (const i in this.lcarterasucvencida) {
      if (this.lcarterasucvencida.hasOwnProperty(i)) {
        const item = this.lcarterasucvencida[i];
        totnumsocios = totnumsocios + item['numsocios'];
        totmonto = totmonto + item['monto'];
      }
    }

    for (const i in this.lcarterasucvencida) {
      if (this.lcarterasucvencida.hasOwnProperty(i)) {
        const item = this.lcarterasucvencida[i];
        const itemSucursal = this.buscarItemPorSucursal(item['csucursal']);

        const porcsocios = Math.round((item['numsocios'] / itemSucursal['numsocios']) * 100 * factor) / factor;
        item['porcsocios'] = porcsocios;

        const porcmonto = Math.round((item['monto'] / itemSucursal['monto']) * 100 * factor) / factor;
        item['porcmonto'] = porcmonto;
      }
    }
    const totporcsocios = Math.round((totnumsocios / this.msumtotalsuc['totnumsocios']) * 100 * factor) / factor;
    const totporcmonto = Math.round((totmonto / this.msumtotalsuc['totmonto']) * 100 * factor) / factor;

    this.msumvencidosuc['totnumsocios'] = totnumsocios;
    this.msumvencidosuc['totporcsocios'] = totporcsocios;
    this.msumvencidosuc['totmonto'] = totmonto;
    this.msumvencidosuc['totporcmonto'] = totporcmonto;
  }

  private buscarItemPorSucursal(csucursal) {
    for (const i in this.lcarterasuctotal) {
      if (this.lcarterasuctotal.hasOwnProperty(i)) {
        const item = this.lcarterasuctotal[i];
        if (item['csucursal'] === csucursal) {
          return item;
        }
      }
    }
    return null;
  }


  // Calculo indicadores por ejecutivo
  public calculaCarteraTotEje() {
    let totnumsocios = 0;
    let totmonto = 0;
    let totpromsocios = 0;

    let totporcsocios = 0;
    let totporcmonto = 0;

    for (const i in this.lcarteraejetotal) {
      if (this.lcarteraejetotal.hasOwnProperty(i)) {
        const item = this.lcarteraejetotal[i];
        totnumsocios = totnumsocios + item['numsocios'];
        totmonto = totmonto + item['monto'];
        totpromsocios = totpromsocios + item['promediosocio'];
      }
    }

    for (const i in this.lcarteraejetotal) {
      if (this.lcarteraejetotal.hasOwnProperty(i)) {
        const item = this.lcarteraejetotal[i];
        const factor = Math.pow(10, 2);

        const porcsocios = Math.round((item['numsocios'] / totnumsocios) * 100 * factor) / factor;
        totporcsocios = totporcsocios + porcsocios;
        item['porcsocios'] = porcsocios;

        const porcmonto = Math.round((item['monto'] / totmonto) * 100 * factor) / factor;
        totporcmonto = totporcmonto + porcmonto;
        item['porcmonto'] = porcmonto;
      }
    }
    totporcsocios = Math.round(totporcsocios);
    totporcmonto = Math.round(totporcmonto);

    this.msumtotaleje['totpromsocios'] = totpromsocios;
    this.msumtotaleje['totnumsocios'] = totnumsocios;
    this.msumtotaleje['totporcsocios'] = totporcsocios;
    this.msumtotaleje['totmonto'] = totmonto;
    this.msumtotaleje['totporcmonto'] = totporcmonto;
  }

  public calculaCarteraVigEje() {
    let totnumsocios = 0;
    let totmonto = 0;
    const factor = Math.pow(10, 2);

    for (const i in this.lcarteraejevigente) {
      if (this.lcarteraejevigente.hasOwnProperty(i)) {
        const item = this.lcarteraejevigente[i];
        totnumsocios = totnumsocios + item['numsocios'];
        totmonto = totmonto + item['monto'];
      }
    }

    for (const i in this.lcarteraejevigente) {
      if (this.lcarteraejevigente.hasOwnProperty(i)) {
        const item = this.lcarteraejevigente[i];
        const itemEjecutivo = this.buscarItemPorEjecutivo(item['cejecutivo']);

        const porcsocios = Math.round((item['numsocios'] / itemEjecutivo['numsocios']) * 100 * factor) / factor;
        item['porcsocios'] = porcsocios;

        const porcmonto = Math.round((item['monto'] / itemEjecutivo['monto']) * 100 * factor) / factor;
        item['porcmonto'] = porcmonto;
      }
    }
    const totporcsocios = Math.round((totnumsocios / this.msumtotaleje['totnumsocios']) * 100 * factor) / factor;
    const totporcmonto = Math.round((totmonto / this.msumtotaleje['totmonto']) * 100 * factor) / factor;

    this.msumvigenteeje['totnumsocios'] = totnumsocios;
    this.msumvigenteeje['totporcsocios'] = totporcsocios;
    this.msumvigenteeje['totmonto'] = totmonto;
    this.msumvigenteeje['totporcmonto'] = totporcmonto;
  }

  public calculaCarteraVenEje() {
    let totnumsocios = 0;
    let totmonto = 0;
    const factor = Math.pow(10, 2);

    for (const i in this.lcarteraejevencida) {
      if (this.lcarteraejevencida.hasOwnProperty(i)) {
        const item = this.lcarteraejevencida[i];
        totnumsocios = totnumsocios + item['numsocios'];
        totmonto = totmonto + item['monto'];
      }
    }

    for (const i in this.lcarteraejevencida) {
      if (this.lcarteraejevencida.hasOwnProperty(i)) {
        const item = this.lcarteraejevencida[i];
        const itemEjecutivo = this.buscarItemPorEjecutivo(item['cejecutivo']);

        const porcsocios = Math.round((item['numsocios'] / itemEjecutivo['numsocios']) * 100 * factor) / factor;
        item['porcsocios'] = porcsocios;

        const porcmonto = Math.round((item['monto'] / itemEjecutivo['monto']) * 100 * factor) / factor;
        item['porcmonto'] = porcmonto;
      }
    }
    const totporcsocios = Math.round((totnumsocios / this.msumtotaleje['totnumsocios']) * 100 * factor) / factor;
    const totporcmonto = Math.round((totmonto / this.msumtotaleje['totmonto']) * 100 * factor) / factor;

    this.msumvencidoeje['totnumsocios'] = totnumsocios;
    this.msumvencidoeje['totporcsocios'] = totporcsocios;
    this.msumvencidoeje['totmonto'] = totmonto;
    this.msumvencidoeje['totporcmonto'] = totporcmonto;
  }

  private buscarItemPorEjecutivo(cejecutivo) {
    for (const i in this.lcarteraejetotal) {
      if (this.lcarteraejetotal.hasOwnProperty(i)) {
        const item = this.lcarteraejetotal[i];
        if (item['cejecutivo'] === cejecutivo) {
          return item;
        }
      }
    }
    return null;
  }

  public descargarReporte(): void {
    this.jasper.nombreReporteJasper = '7/ind_estado_cartera.jasper';
    this.jasper.nombreArchivo = 'REPORTE-ESTADO_CARTERA_XFVEN_INTERNO';

    const itemsucursal = {};
    itemsucursal['SUCTOT'] = { 'ldsourcedetail': this.lcarterasuctotal };
    itemsucursal['SUCVIG'] = { 'ldsourcedetail': this.lcarterasucvigente };
    itemsucursal['SUCVEN'] = { 'ldsourcedetail': this.lcarterasucvencida };
    itemsucursal['SUCTOTSUM'] = { 'ldsourcedetail': [this.msumtotalsuc] };
    itemsucursal['SUCVIGSUM'] = { 'ldsourcedetail': [this.msumvigentesuc] };
    itemsucursal['SUCVENSUM'] = { 'ldsourcedetail': [this.msumvencidosuc] };
    const itemejecutivo = {};
    itemejecutivo['EJETOT'] = { 'ldsourcedetail': this.lcarteraejetotal };
    itemejecutivo['EJEVIG'] = { 'ldsourcedetail': this.lcarteraejevigente };
    itemejecutivo['EJEVEN'] = { 'ldsourcedetail': this.lcarteraejevencida };
    itemejecutivo['EJETOTSUM'] = { 'ldsourcedetail': [this.msumtotaleje] };
    itemejecutivo['EJEVIGSUM'] = { 'ldsourcedetail': [this.msumvigenteeje] };
    itemejecutivo['EJEVENSUM'] = { 'ldsourcedetail': [this.msumvencidoeje] };

    const itemdatasource = {};
    itemdatasource['SUCURSAL'] = itemsucursal;
    itemdatasource['EJECUTIVO'] = itemejecutivo;

    const ldatasource = [];
    ldatasource.push(itemdatasource);

    // Agregar parametros
    this.jasper.parametros.ldsourcedetail = ldatasource;

    this.jasper.generaReporteCore();
  }

}
