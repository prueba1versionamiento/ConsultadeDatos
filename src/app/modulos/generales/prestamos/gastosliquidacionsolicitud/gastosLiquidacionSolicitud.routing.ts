import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { GastosLiquidacionSolicitudComponent } from './componentes/gastosLiquidacionSolicitud.component';

const routes: Routes = [
  { path: '', component: GastosLiquidacionSolicitudComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class GastosLiquidacionSolicitudRoutingModule {}
