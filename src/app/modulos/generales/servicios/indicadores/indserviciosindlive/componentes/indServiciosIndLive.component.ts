import { Component, OnInit, AfterViewInit, OnDestroy, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import * as Highcharts from 'highcharts/highstock';
import { environment } from 'src/environments/environment';
import { SharedModule } from '../../../../../../util/shared/shared.module';
import { JasperModule } from '../../../../../../util/componentes/jasper/jasper.module';
import { HighchartsChartComponent } from 'highcharts-angular';
@Component({
  selector: 'app-serv-ind-live',
  templateUrl: 'indServiciosIndLive.html',
  standalone: true,
  imports: [SharedModule, HighchartsChartComponent, JasperModule],
})
export class IndServiciosIndLiveComponent extends BaseComponent implements OnInit, AfterViewInit, OnDestroy {

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TgenServMetodo', 'MONITORINDIVIDUAL', false);
    this.componentehijo = this;
  }

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  Highcharts = Highcharts;

  chartConstructor = 'stockChart';

  public anio = null;

  ultimotime = null;

  charts: any = [];

  datosserie: any = {};

  puntoSeleccionado: any = {};

  consultamonitor = true;

  ngOnInit() {
    this.anio = this.anioactual;
    super.init(this.formFiltros);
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
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cmetodo', this.mfiltros, this.mfiltrosesp);
    consulta.cantidad = 100;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
    this.mfiltros.pk_cservicio = 4;
  }

  consultaMonitor() {
    const rqConsulta: any = new Object();
    rqConsulta.CODIGOCONSULTA = 'MONITOR_SERV';
    rqConsulta.ultimotime = this.ultimotime;
    rqConsulta.cservicio = 4;

    this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API, loading: false })
      .subscribe(
        resp => {
          this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
          if (resp.cod !== 'OK') {
            return;
          }
          if (!this.estaVacio(resp.ldatos)) {
            const ldataserv: any = this.clasificaServicios(resp.ldatos);
            for (const i in ldataserv) {
              if (ldataserv.hasOwnProperty(i)) {
                const item = ldataserv[i];
                this.llenaDatos(ldataserv[i].ldata, ldataserv[i].cod);
              }
            }
          } else {
            Object.keys(this.datosserie).map(key => {
              this.llenaDatos(this.datosserie[key], key);
            });
          }

          setTimeout(() => {
            this.enproceso = false;
            this.consultaMonitor();
          }, 5000);
        },
        error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        });
  }

  clasificaServicios(ldatos) {
    const mdata: any = {};
    for (const i in ldatos) {
      if (ldatos.hasOwnProperty(i)) {
        const item = ldatos[i];
        if (this.estaVacio(mdata[item.cod])) {
          mdata[item.cod] = {};
          mdata[item.cod].ldata = [];
          mdata[item.cod].cod = item.cod;
        }
        mdata[item.cod].ldata.push(item);
      }
    }
    return this.obtenerListaFromObjeto(mdata);
  }

  llenaDatos(ldatos, codigo) {
    const x = (new Date()).getTime();
    if (this.estaVacio(ldatos)) {
      this.datosserie[codigo].addPoint([x, 0], true, true);
      return;
    }
    for (let i = 0; i < ldatos.length; i++) {
      if (ldatos.hasOwnProperty(i)) {
        const item = ldatos[i];
        if (i === (ldatos.length - 1)) {
          this.datosserie[codigo].addPoint({ x: item.fmil, y: item.te, idr: item.idr, nm: item.nm }, true, true);
          this.ultimotime = item.fmil;
        } else {
          this.datosserie[codigo].addPoint({ x: item.fmil, y: item.te, idr: item.idr, nm: item.nm }, false, true);
        }
      }
    }
  }

  chartRegistraConsultaDatos(event: any, item) {
    this.datosserie[item.pk.cservicio + '-' + item.pk.cmetodo] = event.target.series[0];
  }

  validaFiltrosConsulta(): boolean {
    // return super.validaFiltrosRequeridos();
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    if (resp.cod === 'OK') {
      this.generaGraficos();
    }
  }

  generaGraficos() {
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const item = this.lregistros[i];

        const options: any = {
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
            text: 'Monitor ' + item.alias + '-' + item.nombre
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
                this.chartRegistraConsultaDatos(event, item);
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
            }
          },
          tooltip: {
            formatter: function () {
              return '<b>' + this.y + '</b> Seg.';
            }
          },
          series: [{
            name: 'Tiempo',
            data: (function () {
              const data = [];
              const time = (new Date()).getTime();
              // tslint:disable-next-line:no-shadowed-variable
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

        this.charts.push({
          'codigo': item.pk.cservicio + '-' + item.pk.cmetodo,
          'item': item,
          'chartOptions': options
        });

      }
    }

    setTimeout(() => {
      this.enproceso = false;
      this.consultaMonitor();
    }, 1000);
  }

}
