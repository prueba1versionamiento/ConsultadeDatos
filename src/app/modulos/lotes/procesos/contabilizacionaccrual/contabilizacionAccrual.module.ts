import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { ContabilizacionAccrualRoutingModule } from './contabilizacionAccrual.routing';

import { ContabilizacionAccrualComponent } from './componentes/contabilizacionAccrual.component';
import { ProgressBarModule } from 'primeng/progressbar';
import { PanelModule } from 'primeng/panel';
import { DataViewModule } from 'primeng/dataview';

@NgModule({
  imports: [SharedModule, ContabilizacionAccrualRoutingModule, ProgressBarModule, DataViewModule, PanelModule],
  declarations: [ContabilizacionAccrualComponent]
})
export class ContabilizacionAccrualModule { }
