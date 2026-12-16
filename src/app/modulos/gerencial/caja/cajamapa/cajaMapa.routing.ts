import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { CajaMapaComponent } from './componentes/cajaMapa.component';

const routes: Routes = [
  { path: '', component: CajaMapaComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CajaMapaRoutingModule {}
