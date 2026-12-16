import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../util/componentes/jasper/jasper.module';
import { IndicadoresSucRoutingModule } from './indicadoresSuc.routing';
import { IndicadoresSucComponent } from './componentes/indicadoresSuc.component';
import { HighchartsChartComponent } from 'highcharts-angular';

@NgModule({
  imports: [SharedModule, IndicadoresSucRoutingModule, JasperModule, HighchartsChartComponent],
  declarations: [IndicadoresSucComponent]
})
export class IndicadoresSucModule { }
