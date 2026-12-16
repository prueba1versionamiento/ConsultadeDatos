import { Component, OnInit, AfterViewInit, OnDestroy, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';

import { Chart } from 'angular-highcharts';
import * as Highcharts from 'highcharts';


@Component({
  selector: 'app-serv-gauge',
  template: ``,
  standalone: true
})
export class GaugeComponent extends BaseComponent implements OnInit, AfterViewInit, OnDestroy {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  Highcharts = Highcharts;

  chartConstructor = 'chart';

  chartOptions: any;

  chart: any;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'INDICADORESSERV', false);
    this.componentehijo = this;
  }

  ngOnInit() {

    super.init(this.formFiltros);
    this.llenaDatos(0);

  }

  ngAfterViewInit() {
  }

  ngOnDestroy() {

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
      if (!this.estaVacio(resp.RESPEQUIFAX)) {
        this.llenaDatos(resp.RESPEQUIFAX.ScoreDeudor);
      }
    }
  }

  llenaDatos(score: number) {
    this.chartOptions = {
      chart: {
        type: 'solidgauge'
      },

      title: null,

      pane: {
        center: ['50%', '85%'],
        size: '150%',
        startAngle: -90,
        endAngle: 90,
        background: {
          backgroundColor:
            Highcharts.defaultOptions.legend.backgroundColor || '#FAD7A0',
          innerRadius: '60%',
          outerRadius: '100%',
          shape: 'arc'
        }
      },

      exporting: {
        enabled: false
      },

      tooltip: {
        enabled: false
      },

      // the value axis
      yAxis: {
        stops: [
          [0.2, '#FF2D00'], // red
          [0.6, '#FFFF00'], // yellow
          [0.9, '#55BF3B'] // green
        ],
        lineWidth: 0,
        tickWidth: 0,
        minorTickInterval: null,
        tickAmount: 2,
        labels: {
          y: 16
        },
        min: 1,
        max: 99,
        credits: {
          enabled: false
        },
      },

      plotOptions: {
        solidgauge: {
          dataLabels: {
            y: 5,
            borderWidth: 0,
            useHTML: true
          }
        }
      },
      series: [{
        name: 'Speed',
        data: [score],
        dataLabels: {
          format:
            '<div style="text-align:center">' +
            '<span style="font-size:25px">{y} % </span><br/>' +
            '<span style="font-size:12px;opacity:0.4">Porcentaje de cumplimiento</span>' +
            '</div>'
        },
        tooltip: {
          valueSuffix: 'Porcentaje de cumplimiento'
        }
      }]
    };

    this.chart = new Chart(this.chartOptions);
  }

}
