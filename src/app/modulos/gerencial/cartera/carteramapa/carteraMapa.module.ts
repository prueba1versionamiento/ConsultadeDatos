import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { CarteraMapaRoutingModule } from './carteraMapa.routing';

import { CarteraMapaComponent } from './componentes/carteraMapa.component';
import { MapaModule } from '@cima/modulos/geografico/util/mapa/mapa.module';
import { LovAgenciasComponent } from '@cima/modulos/generales/lov/oficinas/componentes/lov.agencias.component';
import { HighchartsChartComponent } from 'highcharts-angular';

@NgModule({
  imports: [SharedModule, CarteraMapaRoutingModule, MapaModule, LovAgenciasComponent, HighchartsChartComponent],
  declarations: [CarteraMapaComponent]
})
export class CarteraMapaModule { }
