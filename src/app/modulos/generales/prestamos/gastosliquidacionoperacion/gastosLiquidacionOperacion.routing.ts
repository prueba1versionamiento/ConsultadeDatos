import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { GastosLiquidacionOperacionComponent } from './componentes/gastosLiquidacionOperacion.component';

const routes: Routes = [
  { path: '', component: GastosLiquidacionOperacionComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class GastosLiquidacionOperacionRoutingModule {}
