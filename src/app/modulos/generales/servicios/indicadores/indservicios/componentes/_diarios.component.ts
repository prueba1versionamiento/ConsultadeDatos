import { Component, OnInit, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-ind-serv-dia',
  template: '',
  standalone: true,
  imports: [SharedModule]
})
export class DiariosComponent extends BaseComponent implements OnInit, AfterViewInit {

  public numdia = null;

  public lIndicadoresMPM = [];

  public lIndicadoresNumExito = [];

  public lIndicadoresNumFail = [];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'TOT', false);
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


  crearCharIndicadoresDiaExitoMPM(ldataprocesos: any) {
    this.lIndicadoresMPM = [];
    const ldatagroup: any[] = this.agruparDatos(ldataprocesos, 'cmet');
    // Data por proceso
    for (let x = 0; x < ldatagroup.length; x++) {
      if (ldatagroup.hasOwnProperty(x)) {
        const labels = [];
        const ldata: any[] = ldatagroup[x];
        const valuesMax = [];
        const valuesMin = [];
        const valuesProm = [];
        // armar dataset por proceso
        for (let dia = 1; dia <= this.numdia; dia++) {
          labels.push(this.appService.diassemana[dia]);

          let diaencontrado = false;
          for (const i in ldata) {
            if (ldata.hasOwnProperty(i)) {
              const item = ldata[i];
              if (item['dia'] === dia) {
                diaencontrado = true;
                valuesMax.push(item['max']);
                valuesMin.push(item['min']);
                valuesProm.push(item['prom']);
              }
            }
          }
          if (!diaencontrado) {
            valuesMax.push(0);
            valuesMin.push(0);
            valuesProm.push(0);
          }
        }

        // Etiqueta del primer registro
        const datasetMax = {};
        datasetMax['label'] = 'Máximo';
        datasetMax['borderColor'] = this.appService.obtenerColor(x);
        // datasetMax['backgroundColor'] = this.appService.obtenerColor(x);
        datasetMax['data'] = valuesMax;

        const datasetProm = {};
        datasetProm['label'] = 'Promedio';
        datasetProm['borderColor'] = this.appService.obtenerColor(x + 1);
        // datasetProm['backgroundColor'] = this.appService.obtenerColor(x + 1);
        datasetProm['data'] = valuesProm;

        const datasetMin = {};
        datasetMin['label'] = 'Mínimo';
        datasetMin['borderColor'] = this.appService.obtenerColor(x + 2);
        // datasetMin['backgroundColor'] = this.appService.obtenerColor(x + 2);
        datasetMin['data'] = valuesMin;


        const datasets = [];
        datasets.push(datasetMax);
        datasets.push(datasetProm);
        datasets.push(datasetMin);

        let opciones: any = {};
        opciones = Object.assign({}, this.opcBasicasChar);
        opciones.showAllTooltips = false;
        opciones.title = { display: true, text: ldata[0]['nmet'] };

        this.lIndicadoresMPM.push({
          opciones: opciones,
          lineChartData: {
            labels: labels,
            datasets: datasets
          }
        });
      }
    }
  }


  crearCharIndicadoresDiaNumExito(ldataprocesos: any) {
    this.lIndicadoresNumExito = [];
    const ldatagroup: any[] = this.agruparDatos(ldataprocesos, 'cmet');
    // Data por proceso
    for (let x = 0; x <= ldatagroup.length; x++) {
      if (ldatagroup.hasOwnProperty(x)) {
        const labels = [];
        const ldata: any[] = ldatagroup[x];
        const valuesNum = [];
        // armar dataset por proceso
        for (let dia = 1; dia <= this.numdia; dia++) {
          labels.push(this.appService.diassemana[dia]);

          let diaencontrado = false;
          for (const i in ldata) {
            if (ldata.hasOwnProperty(i)) {
              const item = ldata[i];
              if (item['dia'] === dia) {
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
        datasetNum['label'] = 'Ejecuciones Exitosas';
        datasetNum['borderColor'] = '#ffffff';
        datasetNum['backgroundColor'] = '#3498DB';
        datasetNum['data'] = valuesNum;


        const datasets = [];
        datasets.push(datasetNum);

        let opciones: any = {};
        opciones = Object.assign({}, this.opcBasicasChar);
        opciones.showAllTooltips = true;
        opciones.title = { display: true, text: ldata[0]['nmet'] };

        this.lIndicadoresNumExito.push({
          opciones: opciones,
          lineChartData: {
            labels: labels,
            datasets: datasets
          }
        });
      }
    }
  }

  crearCharIndicadoresDiaNumFail(ldataprocesos: any) {
    this.lIndicadoresNumFail = [];
    const ldatagroup: any[] = this.agruparDatos(ldataprocesos, 'cmet');
    // Data por proceso
    for (let x = 0; x <= ldatagroup.length; x++) {
      if (ldatagroup.hasOwnProperty(x)) {
        const labels = [];
        const ldata: any[] = ldatagroup[x];
        const valuesNum = [];
        // armar dataset por proceso
        for (let dia = 1; dia <= this.numdia; dia++) {
          labels.push(this.appService.diassemana[dia]);

          let diaencontrado = false;
          for (const i in ldata) {
            if (ldata.hasOwnProperty(i)) {
              const item = ldata[i];
              if (item['dia'] === dia) {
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

        this.lIndicadoresNumFail.push({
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
