import { LovParametrizacionComponent } from './../../lov/lovparametrizacion/componentes/lov.parametrizacion.component';
import { NgModule } from '@angular/core';
import { SharedModule } from '../../../../util/shared/shared.module';

import { RegRequerimientoComponent } from './componentes/regrequerimiento.component';
import { RegRequerimientoRoutingModule } from './regrequerimiento.routing';
import { LovOperacionTarjetaComponent } from '../../lov/operacion/componentes/lov.operacionTarjeta.component';



@NgModule({
  imports: [SharedModule, RegRequerimientoRoutingModule, LovParametrizacionComponent, LovOperacionTarjetaComponent],
  declarations: [RegRequerimientoComponent]
})
export class RegRequerimientoModule { }
