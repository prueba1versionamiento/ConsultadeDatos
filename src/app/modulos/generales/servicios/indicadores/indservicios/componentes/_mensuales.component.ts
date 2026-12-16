import { Component, OnInit, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-ind-serv-mes',
  template: '',
  standalone: true,
  imports: [SharedModule]
})
export class MensualesComponent extends BaseComponent implements OnInit, AfterViewInit {

  public anio = null;

  public nummes = null;

  public numdia = null;

  public lIndicadoresMensualesExito = [];

  public lIndicadoresMensualesFail = [];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'FIN', false);
    this.componentehijo = this;
  }

  ngOnInit() {
  }

  ngAfterViewInit() {
  }

  // Inicia CONSULTA *********************
  consultar() {
    //
  }

  crearLineIndicadoresMesExito(ldataprocesos: any) {
    this.lIndicadoresMensualesExito = [];
    const ldatagroup: any[] = this.agruparDatos(ldataprocesos, 'cmet');
    // Data por proceso
    for (let x = 0; x <= ldatagroup.length; x++) {
      if (ldatagroup.hasOwnProperty(x)) {
        const labels = [];
        const ldata: any[] = ldatagroup[x];
        const valuesNum = [];

        // armar dataset por proceso
        for (let m = 1; m <= this.nummes; m++) {
          labels.push(this.appService.meses[m]);

          let diaencontrado = false;
          for (const i in ldata) {
            if (ldata.hasOwnProperty(i)) {
              const item = ldata[i];
              if (item['mes'] === m) {
                diaencontrado = true;
                valuesNum.push(item['num']);
              }
            }
          }
          if (!diaencontrado) {
            valuesNum.push(0);
          }
        }

        // Etiqueta del primer registro
        const datasetNum = {};
        datasetNum['label'] = 'Ejecuciones exitosas';
        datasetNum['borderColor'] = this.appService.obtenerColor(x);
        datasetNum['data'] = valuesNum;

        const datasets = [];
        datasets.push(datasetNum);

        let opciones: any = {};
        opciones = Object.assign({}, this.opcBasicasChar);
        opciones.showAllTooltips = true;
        opciones.title = { display: true, text: ldata[0]['nmet'] };

        this.lIndicadoresMensualesExito.push({
          opciones: opciones,
          lineChartData: {
            labels: labels,
            datasets: datasets
          }
        });
      }
    }
  }

  crearLineIndicadoresMesFail(ldataprocesos: any) {
    this.lIndicadoresMensualesFail = [];
    const ldatagroup: any[] = this.agruparDatos(ldataprocesos, 'cmet');
    // Data por proceso
    for (let x = 0; x <= ldatagroup.length; x++) {
      if (ldatagroup.hasOwnProperty(x)) {
        const labels = [];
        const ldata: any[] = ldatagroup[x];
        const valuesNum = [];
        // armar dataset por proceso
        for (let m = 1; m <= this.nummes; m++) {
          labels.push(this.appService.meses[m]);

          let diaencontrado = false;
          for (const i in ldata) {
            if (ldata.hasOwnProperty(i)) {
              const item = ldata[i];
              if (item['mes'] === m) {
                diaencontrado = true;
                valuesNum.push(item['num']);
              }
            }
          }
          if (!diaencontrado) {
            valuesNum.push(0);
          }
        }

        // Etiqueta del primer registro
        const datasetNum = {};
        datasetNum['label'] = 'Ejecuciones Fallidas';
        datasetNum['borderColor'] = '#ffffff';
        datasetNum['backgroundColor'] = '#D35400';
        datasetNum['data'] = valuesNum;

        const datasets = [];
        datasets.push(datasetNum);

        let opciones: any = {};
        opciones = Object.assign({}, this.opcBasicasChar);
        opciones.showAllTooltips = true;
        opciones.title = { display: true, text: ldata[0]['nmet'] };

        this.lIndicadoresMensualesFail.push({
          opciones: opciones,
          lineChartData: {
            labels: labels,
            datasets: datasets
          }
        });
      }
    }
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

}
