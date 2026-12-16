import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { Component, OnInit, AfterViewInit, ViewChild, AfterContentInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import * as Highcharts from 'highcharts';

@Component({
  selector: 'app-indicadores-suc',
  templateUrl: 'indicadoresSuc.html',
  standalone: false
})
export class IndicadoresSucComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('jasper', { static: false })
  public jasper: JasperComponent;

  Highcharts = Highcharts;

  public anio = null;

  public imptodascategorias = false;

  public lsucursales = [];

  private lindicadoressuc = [];

  public nummes = null;

  public lLineGrupoIndicadoresHighCharts = [];

  public nombreIndicador;

  constructor(router: Router, appService: AppService, public route: ActivatedRoute) {
    super(router, appService, 'ABSTRACT', 'DASHBOARDINDSUC', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros, this.route);
    this.anio = this.anioactual;

    if (Number(this.anio) === this.anioactual) {
      this.nummes = this.mesactual - 1;
    } else {
      this.nummes = 12;
    }

    this.consultarCatalogos();
  }

  ngAfterViewInit() {
    this.route['queryParams'].subscribe((p: any) => {
      if (!this.esTabActual()) {
        return;
      }
      if (p.lIndicadoresSucursal) {
        this.nombreIndicador = p.nombreIndicador;
        this.anio = p.anio;
        this.lindicadoressuc = JSON.parse(p.lIndicadoresSucursal);
        setTimeout(() => {
          this.crearDatasetsIndicadores(this.lindicadoressuc);
        }, 100);
      }
    });
  }

  crearNuevo() {
    //
  }

  actualizar() {
    //
  }

  eliminar() {
    //
  }

  cancelar() {
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    //
  }

  consultar() {
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  public postQuery(resp: any) {
    if (resp.cod === 'OK') {
    }
  }

  grabar(): void {
    //
  }

  crearDatasetsIndicadores(ldataprocesos: any) {
    this.lLineGrupoIndicadoresHighCharts = [];
    const ldatagroup: any[] = this.agruparDatos(ldataprocesos, 1);
    // Data por proceso
    for (let x = 0; x < ldatagroup.length; x++) {
      if (ldatagroup.hasOwnProperty(x)) {
        const dataSet = this.crearLineTotalesPorMesHighCharts(ldatagroup[x], x);
        this.lLineGrupoIndicadoresHighCharts.push(dataSet);
      }
    }
  }

  crearLineTotalesPorMesHighCharts(ldata: any, x: number) {
    const labels = [];
    const values = [];

    for (let m = 1; m <= this.nummes; m++) {
      let mesencontrado = false;
      for (const i in ldata) {
        if (ldata.hasOwnProperty(i)) {
          const item = ldata[i];
          if (item[3] === m) {
            mesencontrado = true;
            labels.push(this.appService.meses[m]);
            values.push({ y: item[4] });
          }
        }
      }
      if (!mesencontrado) {
        labels.push(this.appService.meses[m]);
        values.push({ y: 0, cindicador: 0, anio: 0, mes: 0 });
      }
    }

    const data = [{
      name: this.nombreIndicador,
      data: values
    }];

    const chartOptions = {
      chart: {
        type: "spline",
        borderWidth: 1,
        borderColor: '#d7d7d7'
      },
      title: {
        text: this.obtenerNombreSucursal(ldata[0][1])
      },
      xAxis: {
        categories: labels
      },
      yAxis: {
        title: {
          text: "Valor"
        }
      },
      credits: {
        enabled: false
      },
      plotOptions: {
        series: {
          borderWidth: 0,
          dataLabels: {
            enabled: true,
            format: '{point.y:.2f}%',
          },
          cursor: 'pointer',
          point: {
            events: {
              click: (event) => {
                this.mostrarDialogoGenerico = true;
              }
            }
          }
        },
        spline: {
          color: this.appService.obtenerColor(x)
        }
      },
      series: data,
    };

    return chartOptions;
  }

  agruparDatos(ldata: any, groupindex): any[] {
    const datagroup = {};
    const ldatagroup = [];
    for (const i in ldata) {
      if (ldata.hasOwnProperty(i)) {
        const item = ldata[i];
        const ldatatmp = datagroup[item[groupindex]];
        if (ldatatmp === undefined || ldatatmp === null) {
          datagroup[item[groupindex]] = [];
        }
        datagroup[item[groupindex]].push(item);
      }
    }
    for (const i in datagroup) {
      if (datagroup.hasOwnProperty(i)) {
        ldatagroup.push(datagroup[i]);
      }
    }
    return ldatagroup;
  }

  obtenerNombreSucursal(codigo) {
    for (const sucursal of this.lsucursales) {
      if (sucursal.pk.csucursal === codigo) {
        return sucursal.nombre;
      }
    }
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
    consultaSucursal.cantidad = 1000;
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, [], super.llenaListaCatalogo, 'pk.csucursal');

    this.ejecutarConsultaCatalogos();
  }

  public postQueryCatalogos(resp: any) {
    if (resp.cod === 'OK') {
      this.lsucursales = resp.SUCURSAL;
    }
  }

  descargarReporteIndicadores(): void {
    this.jasper.nombreReporteJasper = '19/indicadores.jasper';
    this.jasper.nombreArchivo = 'INDICADORES_' + this.anio;
    this.jasper.parametros.anio = this.anio;
    if (this.imptodascategorias) {
      this.jasper.parametros.ccategoria = null;
    } else {
      // this.jasper.parametros.ccategoria = this.ccategoria;
    }

    this.jasper.generaReporteCore();
  }
}
