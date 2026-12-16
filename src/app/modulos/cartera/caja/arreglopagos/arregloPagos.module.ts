import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { ArregloPagosRoutingModule } from './arregloPagos.routing';

import { ArregloPagosComponent } from './componentes/arregloPagos.component';
import { LovOperCarteraComponent } from '../../lov/oper/componentes/lov.operCartera.component';




@NgModule({
  imports: [SharedModule, ArregloPagosRoutingModule, LovOperCarteraComponent],
  declarations: [ArregloPagosComponent]
})
export class ArregloPagosModule { }
