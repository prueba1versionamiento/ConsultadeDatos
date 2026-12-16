import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { SaldoPromedioRoutingModule } from './saldoPromedio.routing';

import { SaldoPromedioComponent } from './componentes/saldoPromedio.component';
import { JasperModule } from '../../../../util/componentes/jasper/jasper.module';
import {SelectButtonModule} from 'primeng/selectbutton';

@NgModule({
  imports: [SharedModule, SaldoPromedioRoutingModule, JasperModule, SelectButtonModule],
  declarations: [SaldoPromedioComponent]
})
export class SaldoPromedioModule { }
