import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { CreditosNoAprobadosRoutingModule } from './creditosNoAprobados.routing';
import { JasperModule } from '../../../../util/componentes/jasper/jasper.module';

import { CreditosNoAprobadosComponent } from './componentes/creditosNoAprobados.component';


@NgModule({
  imports: [SharedModule, CreditosNoAprobadosRoutingModule, JasperModule ],
  declarations: [CreditosNoAprobadosComponent]
})
export class CreditosNoAprobadosModule { }
