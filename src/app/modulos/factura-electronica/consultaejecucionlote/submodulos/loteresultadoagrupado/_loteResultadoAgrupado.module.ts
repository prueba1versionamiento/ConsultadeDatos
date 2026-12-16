import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';

import { LoteResultadoAgrupadoRoutingModule } from './_loteResultadoAgrupado.routing';
 
import { LoteResultadoAgrupadoComponent } from './componentes/_loteResultadoAgrupado.component';

@NgModule({
  imports: [SharedModule, LoteResultadoAgrupadoRoutingModule],
  declarations: [LoteResultadoAgrupadoComponent],
  exports: [LoteResultadoAgrupadoComponent]
})
export class LoteResultadoAgrupadoModule { }
