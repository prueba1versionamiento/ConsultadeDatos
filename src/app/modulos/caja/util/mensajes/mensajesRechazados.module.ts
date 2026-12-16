import { NgModule } from '@angular/core';

import { MensajesRechazadosComponent } from './mensajesRechazados.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@NgModule({
  imports: [SharedModule],
  declarations: [MensajesRechazadosComponent],
  exports: [MensajesRechazadosComponent]
})
export class MensajesRechazadosModule { }
