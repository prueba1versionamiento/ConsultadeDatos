import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { Component, OnInit, AfterViewInit, ViewChild, AfterContentInit } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import * as Highcharts from 'highcharts';

@Component({
  selector: 'app-indicadores',
  templateUrl: 'indicadoresCia.html',
  standalone: false
})
export class IndicadoresCiaComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('jasper', { static: false })
  public jasper: JasperComponent;

  public anio = null;

  public imptodascategorias = false;

  public ccategoria: number;

  public lcategoria: SelectItem[] = [{ label: '...', value: null }];

  public lsucursales = [];

  private ldefinicion = [];

  private lindicadores = [];

  private lindicadoressuc = [];

  public nummes = null;

  Highcharts = Highcharts;

  public lLineGrupoIndicadoresHighCharts = [];

  public pieSucursalesHighCharts: any = {};

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'DASHBOARDIND', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.anio = this.anioactual;
    this.consultarCatalogos();
  }

  ngAfterViewInit() {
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
    if (this.estaVacio(this.anio)) {
      super.mostrarMensajeError('AÑO REQUERIDO');
      return;
    }
    if (this.estaVacio(this.ccategoria)) {
      super.mostrarMensajeError('CATEGORIA DEL INDICADOR REQUERIDA');
      return;
    }

    if (Number(this.anio) === this.anioactual) {
      this.nummes = this.mesactual - 1;
    } else {
      this.nummes = 12;
    }

    this.rqConsulta.CODIGOCONSULTA = 'INDICADORES_FINANCIEROS';
    this.rqConsulta.anio = this.anio;
    this.rqConsulta.ccategoria = this.ccategoria;

    super.consultar();
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  public postQuery(resp: any) {
    if (resp.cod === 'OK') {
      this.ldefinicion = resp.DEFINICION;
      this.lindicadores = resp.INDICADORES;
      this.lindicadoressuc = resp.INDICADORESSUC;

      this.crearDatasetsIndicadores(this.lindicadores);
    }
  }

  grabar(): void {
    //
  }

  crearDatasetsIndicadores(ldataprocesos: any) {
    this.lLineGrupoIndicadoresHighCharts = [];
    const ldatagroup: any[] = this.agruparDatos(ldataprocesos, 0);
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
          if (item[2] === m) {
            mesencontrado = true;
            labels.push(this.appService.meses[m]);
            values.push({ y: item[3], cindicador: item[0], anio: item[1], mes: item[2] });
          }
        }
      }
      if (!mesencontrado) {
        labels.push(this.appService.meses[m]);
        values.push({ y: 0, cindicador: 0, anio: 0, mes: 0 });
      }
    }

    const data = [{
      name: this.obtenerNombreIndicador(ldata[0][0]),
      data: values
    }];

    const chartOptions = {
      chart: {
        type: "spline",
        borderWidth: 1,
        borderColor: '#d7d7d7'
      },
      title: {
        text: this.obtenerNombreIndicador(ldata[0][0])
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
                this.llenarIndicadoresSucursal(event.point.cindicador, event.point.anio, event.point.mes, event.point.series.name + ' - (' + event.point.category + ')');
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

  llenarIndicadoresSucursal(cindicador: any, anio: any, mes: any, nombre) {
    for (const sucursal of this.lsucursales) {
      sucursal.valor = 0;
    }
    for (const sucursal of this.lsucursales) {
      for (const indSucursal of this.lindicadoressuc) {
        const indCodInd = indSucursal[0];
        const indCodSuc = indSucursal[1];
        const indAnio = indSucursal[2];
        const indMes = indSucursal[3];
        const indValor = indSucursal[4];

        if (indCodInd === cindicador && indCodSuc === sucursal.pk.csucursal && indAnio === anio && indMes === mes) {
          sucursal.valor = indValor;
          break;
        }
      }
    }
    this.lsucursales.sort((a, b) => b.valor - a.valor);

    this.crearPieSucursalesHighCharts(this.lsucursales, nombre);
  }

  crearPieSucursalesHighCharts(lsucursales: any, nombre) {
    const values = [];

    for (const item of lsucursales) {
      values.push({ name: item.nombre, y: item.valor });
    }


    const data = [{
      name: 'Valores',
      colorByPoint: true,
      data: values
    }];

    this.pieSucursalesHighCharts = {
      chart: {
        plotBackgroundColor: null,
        plotBorderWidth: null,
        plotShadow: false,
        type: 'pie'
      },
      title: {
        text: nombre
      },
      tooltip: {
        pointFormat: '{series.name} <b>{point.percentage:.2f}%</b>'
      },
      accessibility: {
        point: {
          valueSuffix: '%'
        }
      },
      plotOptions: {
        pie: {
          allowPointSelect: true,
          cursor: 'pointer',
          dataLabels: {
            enabled: true,
            format: '{point.name}: <b>{point.percentage:.2f} % </b>'
          },
          showInLegend: false
        }
      },
      series: data,
    };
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

  obtenerNombreIndicador(codigo) {
    for (const ind of this.ldefinicion) {
      if (ind[0] === codigo) {
        return ind[1];
      }
    }
  }

  public cargarPaginaRegistraAccion(serie) {
    if (!this.estaVacio(serie) && !this.estaVacio(serie.data)) {
      const lindicadoressuctmp = this.lindicadoressuc.filter(n => n[0] === serie.data[0].cindicador);
      const queryParams = { lIndicadoresSucursal: JSON.stringify(lindicadoressuctmp), nombreIndicador: serie.name, anio: serie.data[0].anio };
      this.appService.cargarPagina('19-45', queryParams);
    }
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const conCat = super.crearConsulta('TgerIndicadorCategoria', 'Y', 'pk.nombre', null, null);
    conCat.cantidad = 100;
    this.addConsultaCatalogos('CAT', conCat, this.lcategoria, super.llenaListaCatalogo, 'pk');

    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
    consultaSucursal.cantidad = 1000;
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, [], super.llenaListaCatalogo, 'pk.csucursal');

    this.ejecutarConsultaCatalogos();
  }

  public postQueryCatalogos(resp: any) {
    if (resp.cod === 'OK') {
      this.lsucursales = resp.SUCURSAL;

      if (this.lcategoria.length > 1) {
        this.ccategoria = this.lcategoria[1].value;
        setTimeout(() => {
          this.consultar();
        }, 500);
      }
    }
  }

  descargarReporteIndicadores(): void {
    this.jasper.nombreReporteJasper = '19/indicadores.jasper';
    this.jasper.nombreArchivo = 'INDICADORES_' + this.anio;
    this.jasper.parametros.anio = this.anio;
    if (this.imptodascategorias) {
      this.jasper.parametros.ccategoria = null;
    } else {
      this.jasper.parametros.ccategoria = this.ccategoria;
    }

    this.jasper.generaReporteCore();
  }
}
