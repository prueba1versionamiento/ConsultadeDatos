import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { CambiosEnElPatrimonioRoutingModule } from './cambiosEnElPatrimonio.routing';
import { JasperModule } from '../../../../util/componentes/jasper/jasper.module';

import { CambiosEnElPatrimonioComponent } from './componentes/cambiosEnElPatrimonio.component';


@NgModule({
  imports: [SharedModule, CambiosEnElPatrimonioRoutingModule, JasperModule ],
  declarations: [CambiosEnElPatrimonioComponent]
})
export class CambiosEnElPatrimonioModule { }
