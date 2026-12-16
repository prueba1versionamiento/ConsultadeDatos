import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../util/componentes/jasper/jasper.module';
import { IndicadoresCiaRoutingModule } from './indicadoresCia.routing';
import { IndicadoresCiaComponent } from './componentes/indicadoresCia.component';
import { HighchartsChartComponent } from 'highcharts-angular';

@NgModule({
  imports: [SharedModule, IndicadoresCiaRoutingModule, JasperModule, HighchartsChartComponent],
  declarations: [IndicadoresCiaComponent]
})
export class IndicadoresCiaModule { }
