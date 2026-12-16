import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { GastosLiquidacionSolicitudRoutingModule } from './gastosLiquidacionSolicitud.routing';

import { GastosLiquidacionSolicitudComponent } from './componentes/gastosLiquidacionSolicitud.component';
import { LovPersonasComponent } from '../../../personas/lov/personas/componentes/lov.personas.component';
import { LovSolicitudesComponent } from '../../../cartera/lov/solicitudes/componentes/lov.solicitudes.component';


@NgModule({
  imports: [SharedModule, GastosLiquidacionSolicitudRoutingModule, LovPersonasComponent, LovSolicitudesComponent],
  declarations: [GastosLiquidacionSolicitudComponent]
})
export class GastosLiquidacionSolicitudModule { }
