import { NgModule } from '@angular/core';
import { SharedModule } from '../../../util/shared/shared.module';
import { CamaraRoutingModule } from './camara.routing';

import { CamaraComponent } from './componentes/camara.component';

@NgModule({
  imports: [SharedModule, CamaraRoutingModule],
  declarations: [CamaraComponent],
  exports: [CamaraComponent],
})
export class CamaraModule { }

