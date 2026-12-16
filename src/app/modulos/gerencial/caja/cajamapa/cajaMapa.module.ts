import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { CajaMapaRoutingModule } from './cajaMapa.routing';

import { CajaMapaComponent } from './componentes/cajaMapa.component';
import { MapaModule } from '@cima/modulos/geografico/util/mapa/mapa.module';
import { LovAgenciasComponent } from '@cima/modulos/generales/lov/oficinas/componentes/lov.agencias.component';
import { HighchartsChartComponent } from 'highcharts-angular';

@NgModule({
  imports: [SharedModule, CajaMapaRoutingModule, MapaModule, LovAgenciasComponent, HighchartsChartComponent],
  declarations: [CajaMapaComponent]
})
export class CajaMapaModule { }
