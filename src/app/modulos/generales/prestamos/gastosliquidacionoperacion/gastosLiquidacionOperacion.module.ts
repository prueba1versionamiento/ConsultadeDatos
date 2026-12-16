import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { GastosLiquidacionOperacionRoutingModule } from './gastosLiquidacionOperacion.routing';

import { GastosLiquidacionOperacionComponent } from './componentes/gastosLiquidacionOperacion.component';
import { LovPersonasComponent } from '../../../personas/lov/personas/componentes/lov.personas.component';
import { LovOperacionCarteraComponent } from '../../../cartera/lov/operacion/componentes/lov.operacionCartera.component';


@NgModule({
  imports: [SharedModule, GastosLiquidacionOperacionRoutingModule, LovPersonasComponent, LovOperacionCarteraComponent],
  declarations: [GastosLiquidacionOperacionComponent]
})
export class GastosLiquidacionOperacionModule { }
