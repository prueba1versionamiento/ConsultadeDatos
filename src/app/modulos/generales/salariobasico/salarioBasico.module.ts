import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { SalarioBasicoRoutingModule } from './salarioBasico.routing';

import { SalarioBasicoComponent } from './componentes/salarioBasico.component';


@NgModule({
  imports: [SharedModule, SalarioBasicoRoutingModule ],
  declarations: [SalarioBasicoComponent]
})
export class SalarioBasicoModule { }
