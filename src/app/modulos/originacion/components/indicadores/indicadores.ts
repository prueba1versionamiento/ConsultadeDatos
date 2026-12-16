import { Component, OnInit } from "@angular/core";
import { Router } from "@angular/router";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { Indicador } from "../../interfaces/indicadores.interface";
import { FiltrosIndicadores } from "../../interfaces/seguimiento.interface";
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-indicadores',
  templateUrl: 'indicadores.html',
  styleUrls: ['indicadores.scss'],
  standalone: true,
  imports: [SharedModule]
})
export class IndicadoresComponent extends BaseComponent implements OnInit {

  public datosIndicadores: { tasa: Indicador, indicadores: Indicador[] };

  public constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'INDICADORES', false);
  }

  public ngOnInit(): void {
    this.componentehijo = this;
    this.init(this.route);
  }

  public consultarIndicadores(filtros: FiltrosIndicadores): void {
    this.rqConsulta.CODIGOCONSULTA = 'PROCESOSINDICADORES';
    this.rqConsulta.csucursalagencia = filtros.csucursal;
    this.rqConsulta.cusuarioasesor = filtros.cusuarioasesor;
    this.rqConsulta.fdesde = filtros.fdesde;
    this.rqConsulta.fhasta = filtros.fhasta;
    super.consultar();
  }

  public postQuery(resp: any): void {
    if (resp.INDICADORES) {
      const totalGanados = resp.INDICADORES[0].numero;
      const total = resp.INDICADORES[2].numero;
      let tasaConversion = (totalGanados / total);
      tasaConversion = isNaN(tasaConversion) ? 0 : Number(tasaConversion.toFixed(2));
      this.datosIndicadores = { tasa: { color: '#49446A', label: 'TASA CONVERSION', numero: tasaConversion }, indicadores: [] };
      delete resp.INDICADORES[0];
      Object.values(resp.INDICADORES).forEach(({ label, color, numero }) => {
        this.datosIndicadores.indicadores.push({ label: label.toUpperCase(), color, numero });
      });
    }
  }
}