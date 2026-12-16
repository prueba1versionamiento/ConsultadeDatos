import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { GenPantallasRoutingModule } from './genPantallas.routing';

import { GenPantallasComponent } from './componentes/genPantallas.component';
import {PickListModule} from 'primeng/picklist';

@NgModule({
  imports: [SharedModule, GenPantallasRoutingModule, PickListModule ],
  declarations: [GenPantallasComponent]
})
export class GenPantallasModule { }
