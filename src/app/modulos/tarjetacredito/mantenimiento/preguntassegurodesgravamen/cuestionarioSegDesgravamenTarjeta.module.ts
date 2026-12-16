import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { CuestionarioSegDesgravamentRoutingModule } from './cuestionarioSegDesgravamenTarjeta.routing';

import { AccordionModule } from 'primeng/accordion';
import { ScrollPanelModule } from 'primeng/scrollpanel';
import { CuestionarioSegDesgravamenTarjetaComponent } from './componentes/cuestionarioSegDesgravamenTarjeta.component';


@NgModule({
  imports: [SharedModule, CuestionarioSegDesgravamentRoutingModule, AccordionModule, ScrollPanelModule],
  declarations: [CuestionarioSegDesgravamenTarjetaComponent],
  exports: [CuestionarioSegDesgravamenTarjetaComponent],
})
export class CuestionarioSegDesgravamentModule { }
