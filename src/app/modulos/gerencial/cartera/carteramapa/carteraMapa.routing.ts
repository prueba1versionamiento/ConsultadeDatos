import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { CarteraMapaComponent } from './componentes/carteraMapa.component';

const routes: Routes = [
  { path: '', component: CarteraMapaComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CarteraMapaRoutingModule {}
