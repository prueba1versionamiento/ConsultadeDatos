import { Component, OnInit, AfterViewInit, OnDestroy, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { Chart } from 'angular-highcharts';

@Component({
  selector: 'app-saldo-boveda',
  template: ``,
  standalone: true,
  imports: [SharedModule]
})
export class BovedaSaldoGaugeComponent extends BaseComponent implements OnInit, AfterViewInit, OnDestroy {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  chartOptions: any;

  chart: any;

  saldoMonetario: string;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'INDICADORSALDOBOVEDA', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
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

  validaFiltrosConsulta(): boolean {
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
  }

  llenaDatos(saldoBoveda: number, seguroBoveda: number, nombreSucursal: String) {
    if (nombreSucursal == null) {
      nombreSucursal = '';
    }
    if (saldoBoveda != 0 && seguroBoveda != 0 && nombreSucursal != null) {

      let color: string;
      color = this.obtenerColor(saldoBoveda, seguroBoveda);
      this.saldoMonetario = saldoBoveda.toLocaleString('en-US', { minimumFractionDigits: 2 });

      this.chartOptions = {
        chart: {
          plotBackgroundColor: null,
          plotBorderWidth: null,
          plotShadow: false,
          type: 'pie'
        },
        title: {
          text: 'BÓVEDA ' + nombreSucursal,
          align: 'center',
          style: {
            fontSize: '1em'
          },
        },
        subtitle: {
          useHTML: true,
          text: `<span style="font-size: 14px;margin-left: 1em;">SALDO</span>
          <br>
          <span style="font-size: 12px"> <b>$${this.saldoMonetario}</b></span>`,
          floating: true,
          verticalAlign: 'middle',
          y: 25
        },
        tooltip: {
          pointFormat: ''
        },
        plotOptions: {
          pie: {
            innerSize: '80%',
            allowPointSelect: false,
            dataLabels: {
              enabled: false
            },
            showInLegend: false
          }
        },
        colors: [color],
        series: [{
          name: '',
          data: [
            {
              name: 'SALDO',
              y: saldoBoveda,
            }
          ]
        }]
      }
      this.chart = new Chart(this.chartOptions);
    }
  }

  obtenerColor(saldoBoveda, seguroBoveda): string {
    if (saldoBoveda < seguroBoveda * 0.8) {
      return '#9ee27f'; // verde
    } else if (saldoBoveda >= seguroBoveda * 0.8 && saldoBoveda <= seguroBoveda * 1) {
      return '#FFF116'; // amarillo
    } else {
      return '#FF1616'; // rojo
    }
  }

}
