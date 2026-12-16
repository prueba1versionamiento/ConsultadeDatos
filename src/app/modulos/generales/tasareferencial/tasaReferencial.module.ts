import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { TasaReferencialRoutingModule } from './tasaReferencial.routing';
import { MonedasComponent } from '../../generales/monedas/componentes/monedas.component';

import { TasaReferencialComponent } from './componentes/tasaReferencial.component';



@NgModule({
  imports: [SharedModule, TasaReferencialRoutingModule, MonedasComponent],
  declarations: [TasaReferencialComponent]
})
export class TasaReferencialModule { }
