import { JasperComponent } from '../../../../../../util/componentes/jasper/componentes/jasper.component';
import { Component, OnInit, AfterViewInit, OnDestroy, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import * as Highcharts from 'highcharts/highstock';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../../../util/componentes/jasper/jasper.module';
import { HighchartsChartComponent } from 'highcharts-angular';

@Component({
  selector: 'app-serv-ind-live',
  templateUrl: 'indServiciosLive.html',
  standalone: true,
  imports: [SharedModule, HighchartsChartComponent, JasperModule],
})
export class IndServiciosLiveComponent extends BaseComponent implements OnInit, AfterViewInit, OnDestroy {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public anio = null;

  @ViewChild('reptotal', { static: false })
  public jaspertotales: JasperComponent;

  Highcharts = Highcharts;

  chartConstructor = 'stockChart';

  chartOptions: any;

  ultimotime = null;

  ldatosserie = null;

  ldatosdetalle = [];

  puntoSeleccionado: any = {};

  consultamonitor = true;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'INDICADORESSERV', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    this.anio = this.anioactual;
    super.init(this.formFiltros);

    this.chartOptions = {
      rangeSelector: {
        buttons: [{
          count: 1,
          type: 'minute',
          text: '1M'
        }, {
          count: 5,
          type: 'minute',
          text: '5M'
        }, {
          count: 30,
          type: 'minute',
          text: '30M'
        }, {
          count: 1,
          type: 'hour',
          text: '1H'
        }, {
          count: 8,
          type: 'hour',
          text: '8H'
        }, {
          type: 'all',
          text: 'All'
        }],
        inputEnabled: false,
        selected: 2
      },
      title: {
        text: 'Monitor de servicios'
      },
      subtitle: {
        text: 'Transacciones Exitosas'
      },
      xAxis: {
        type: 'datetime'
      },
      yAxis: {
        title: {
          text: 'Tiempo de ejecución'
        }
      },
      chart: {
        type: 'area',
        zoomType: 'x',
        events: {
          load: (event) => {
            this.chartIniciaConsultaDatos(event);
          },
        },
        backgroundColor: {
          linearGradient: { x1: 0, y1: 0, x2: 1, y2: 1 },
          stops: [
            [0, '#ffffff'],
            [1, '#e6e6e6']
          ]
        }
      },
      plotOptions: {
        area: {
          fillColor: {
            linearGradient: { x1: 0, y1: 0, x2: 1, y2: 1 },
            stops: [
              [0, '#ffffff'],
              [1, Highcharts.getOptions().colors[0]]
            ]
          },
          marker: {
            radius: 5
          },
          lineWidth: 1,
          states: {
            hover: {
              lineWidth: 2
            }
          },
        },
        series: {
          turboThreshold: 10000,
          point: {
            events: {
              click: this.chartPointClick.bind(this)
            }
          }
        }
      },
      tooltip: {
        formatter: function () {
          return '<b>' + this.y + '</b> Min.';
        }
      },
      series: [{
        name: 'Tiempo',
        data: (function () {
          const data = [];
          const time = (new Date()).getTime();
          let i;
          for (i = -5000; i <= 0; i += 10) {
            data.push({
              x: time + i * 1000,
              y: 0
            });
          }
          return data;
        }()),
        color: Highcharts.getOptions().colors[0]
      }]
    };
  }

  ngAfterViewInit() {
  }

  ngOnDestroy() {
    this.consultamonitor = false;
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
    //
  }

  public selectRegistro(registro: any) {
    //
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.rqConsulta.CODIGOCONSULTA = 'MONITOR_SERV_TRAN';
    this.rqConsulta.ultimotime = this.ultimotime;
    this.rqConsulta.cservicio = this.mfiltros.cservicio;

    this.enproceso = false;
    super.consultar();
  }

  chartIniciaConsultaDatos(event: any) {
    this.ldatosserie = event.target.series[0];
    this.consultar();
  }

  chartPointClick(event: any) {
    this.puntoSeleccionado = event.point;
    if (this.estaVacio(this.puntoSeleccionado.idr)) {
      return;
    }
    this.consultarDetalle();
    this.mostrarDialogoGenerico = true;
  }

  private fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    // return super.validaFiltrosRequeridos();
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    if (resp.cod === 'OK') {
      this.llenaDatos(resp.ldatos);
      if (!this.consultamonitor) {
        return;
      }
      setTimeout(() => {
        if (!this.consultamonitor) {
          return;
        }
        this.enproceso = false;
        this.consultar();
      }, 5000);
    }
  }

  llenaDatos(ldatos) {
    const x = (new Date()).getTime();
    if (this.estaVacio(ldatos)) {
      this.ldatosserie.addPoint([x, 0], true, true);
      return;
    }
    for (let i = 0; i < ldatos.length; i++) {
      if (ldatos.hasOwnProperty(i)) {
        const item = ldatos[i];
        if (i === (ldatos.length - 1)) {
          this.ldatosserie.addPoint({ x: item.fmil, y: item.tp, idr: item.idr, ts: item.ts, nt: item.nt }, true, true);
          this.ultimotime = item.fmil;
        } else {
          this.ldatosserie.addPoint({ x: item.fmil, y: item.tp, idr: item.idr, ts: item.ts, nt: item.nt }, false, true);
        }
      }
    }
  }

  consultarDetalle() {
    this.ldatosdetalle = [];

    const rqConsulta: any = new Object();
    rqConsulta.CODIGOCONSULTA = 'DATOS_LOG_SERV';
    rqConsulta.idr = this.puntoSeleccionado.idr;

    this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API, loading: false })
      .subscribe(
        resp => {
          this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
          if (resp.cod !== 'OK') {
            return;
          }
          this.ldatosdetalle = resp.ldatos;
        },
        error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        });
  }

  descargarReporteTotal(): void {
    this.jaspertotales.nombreReporteJasper = '20/bam_proc_creados.jasper';
    this.jaspertotales.nombreArchivo = 'PROCESOS_CREADOS_';

    // Agregar parametros
    this.jaspertotales.parametros.anio = this.anio;
    this.jaspertotales.agregarReporte('20/bam_proc_creados_mes.jasper');

    this.jaspertotales.generaReporteCore();
  }
}
