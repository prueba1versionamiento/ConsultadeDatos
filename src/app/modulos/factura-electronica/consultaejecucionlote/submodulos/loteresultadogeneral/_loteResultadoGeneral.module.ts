import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { LoteResultadoGeneralRoutingModule } from './_loteResultadoGeneral.routing';

import { LoteResultadoGeneralComponent } from './componentes/_loteResultadoGeneral.component';

@NgModule({
  imports: [SharedModule,  LoteResultadoGeneralRoutingModule],
  declarations: [LoteResultadoGeneralComponent],
  exports: [LoteResultadoGeneralComponent]
})
export class LoteResultadoGeneralModule { }
