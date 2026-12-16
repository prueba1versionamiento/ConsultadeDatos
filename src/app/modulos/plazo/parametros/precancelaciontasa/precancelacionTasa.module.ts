import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { PrecancelacionTasaRoutingModule } from './precancelacionTasa.routing';

import { PrecancelacionTasaComponent } from './componentes/precancelacionTasa.component';


@NgModule({
  imports: [SharedModule, PrecancelacionTasaRoutingModule],
  declarations: [PrecancelacionTasaComponent]
})
export class PrecancelacionTasaModule { }
