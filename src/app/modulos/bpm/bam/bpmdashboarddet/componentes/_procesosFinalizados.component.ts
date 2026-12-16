import { Component, OnInit, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';


@Component({
  selector: 'app-bpm-dash-fin',
  template: '',
  standalone: true
})
export class ProcesosFinalizadosComponent extends BaseComponent implements OnInit, AfterViewInit {

  public anio = null;

  public nummes = null;

  public pieTodos = {};

  public pieAprobados = {};

  public pieNegados = {};

  public linePorMesTodos = {};

  public linePorMesAprobados = {};

  public linePorMesNegados = {};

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

  crearPieTodos(ldata: any) {
    const labels = [];
    const values = [];
    const colors = [];
    for (const i in ldata) {
      if (ldata.hasOwnProperty(i)) {
        const item = ldata[i];
        labels.push(item[0]);
        values.push(item[1]);
        colors.push(this.appService.obtenerColor(Number(i)));
      }
    }
    this.pieTodos = {
      labels: labels,
      datasets: [
        {
          data: values,
          backgroundColor: colors,
          hoverBackgroundColor: colors
        }]
    };
  }

  crearPieAprobados(ldata: any) {
    const labels = [];
    const values = [];
    const colors = [];
    for (const i in ldata) {
      if (ldata.hasOwnProperty(i)) {
        const item = ldata[i];
        labels.push(item[0]);
        values.push(item[1]);
        colors.push(this.appService.obtenerColor(Number(i)));
      }
    }
    this.pieAprobados = {
      labels: labels,
      datasets: [
        {
          data: values,
          backgroundColor: colors,
          hoverBackgroundColor: colors
        }]
    };
  }

  crearPieNegados(ldata: any) {
    const labels = [];
    const values = [];
    const colors = [];
    for (const i in ldata) {
      if (ldata.hasOwnProperty(i)) {
        const item = ldata[i];
        labels.push(item[0]);
        values.push(item[1]);
        colors.push(this.appService.obtenerColor(Number(i)));
      }
    }
    this.pieNegados = {
      labels: labels,
      datasets: [
        {
          data: values,
          backgroundColor: colors,
          hoverBackgroundColor: colors
        }]
    };
  }

  crearLinePorMesTodos(ldata: any) {
    const labels = [];
    const values = [];

    for (let m = 1; m <= this.nummes; m++) {
      let mesencontrado = false;
      for (const i in ldata) {
        if (ldata.hasOwnProperty(i)) {
          const item = ldata[i];
          if (item[0] === m) {
            mesencontrado = true;
            labels.push(this.appService.meses[m]);
            values.push(item[1]);
          }
        }
      }
      if (!mesencontrado) {
        labels.push(this.appService.meses[m]);
        values.push(0);
      }
    }

    this.linePorMesTodos = {
      labels: labels,
      datasets: [
        {
          label: 'TODOS',
          data: values,
          borderColor: this.appService.obtenerColor(2),
        }]
    };
  }

  crearLinePorMesAprobados(ldataprocesos: any) {
    const labels = [];
    const datasets = [];
    const ldatagroup: any[] = this.agruparDatos(ldataprocesos, 0);
    // Data por proceso
    for (let x = 0; x <= ldatagroup.length; x++) {
      if (ldatagroup.hasOwnProperty(x)) {
        const ldata: any[] = ldatagroup[x];
        const dataset = {};
        const values = [];
        // armar dataset por proceso
        for (let m = 1; m <= this.nummes; m++) {
          if (x === 0) { labels.push(this.appService.meses[m]); } // Etiqueta mes

          let mesencontrado = false;
          for (const i in ldata) {
            if (ldata.hasOwnProperty(i)) {
              const item = ldata[i];
              if (item[1] === m) {
                mesencontrado = true;
                values.push(item[2]);
              }
            }
          }
          if (!mesencontrado) {
            values.push(0);
          }
        }
        // Etiqueta del primer registro
        dataset['label'] = ldata[0][0];
        dataset['borderColor'] = this.appService.obtenerColor(x);
        dataset['data'] = values;
        datasets.push(dataset);
        // fin dataset por proceso
      }
    }

    this.linePorMesAprobados = {
      labels: labels,
      datasets: datasets
    };
  }


  crearLinePorMesNegados(ldataprocesos: any) {
    const labels = [];
    const datasets = [];
    const ldatagroup: any[] = this.agruparDatos(ldataprocesos, 0);
    // Data por proceso
    for (let x = 0; x <= ldatagroup.length; x++) {
      if (ldatagroup.hasOwnProperty(x)) {
        const ldata: any[] = ldatagroup[x];
        const dataset = {};
        const values = [];
        // armar dataset por proceso
        for (let m = 1; m <= this.nummes; m++) {
          if (x === 0) { labels.push(this.appService.meses[m]); } // Etiqueta mes

          let mesencontrado = false;
          for (const i in ldata) {
            if (ldata.hasOwnProperty(i)) {
              const item = ldata[i];
              if (item[1] === m) {
                mesencontrado = true;
                values.push(item[2]);
              }
            }
          }
          if (!mesencontrado) {
            values.push(0);
          }
        }
        // Etiqueta del primer registro
        dataset['label'] = ldata[0][0];
        dataset['borderColor'] = this.appService.obtenerColor(x);
        dataset['data'] = values;
        datasets.push(dataset);
        // fin dataset por proceso
      }
    }

    this.linePorMesNegados = {
      labels: labels,
      datasets: datasets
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

}
