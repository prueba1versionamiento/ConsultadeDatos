import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { PepsRoutingModule } from './peps.routing';

import { PepsComponent } from './componentes/peps.component';


@NgModule({
  imports: [SharedModule, PepsRoutingModule ],
  declarations: [PepsComponent]
})
export class PepsModule { }
