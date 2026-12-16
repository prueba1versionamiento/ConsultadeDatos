import { ChequesLocalesComponent } from './componentes/cheques.component';

import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { ChequesLocalesRoutingModule } from './cheques.routing';

@NgModule({
  imports: [SharedModule, ChequesLocalesRoutingModule],
  declarations: [ChequesLocalesComponent],
  exports: [ChequesLocalesComponent]
})
export class ChequesLocalesModule { }
