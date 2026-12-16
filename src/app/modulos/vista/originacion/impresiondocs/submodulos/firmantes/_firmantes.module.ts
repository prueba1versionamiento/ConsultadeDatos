import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { FirmantesRoutingModule } from './_firmantes.routing';
import { LovPersonasComponent } from '../../../../../personas/lov/personas/componentes/lov.personas.component';

import { FirmantesComponent } from './componentes/_firmantes.component';


@NgModule({
  imports: [SharedModule, FirmantesRoutingModule, LovPersonasComponent],
  declarations: [FirmantesComponent],
  exports: [FirmantesComponent]
})
export class FirmantesModule { }
