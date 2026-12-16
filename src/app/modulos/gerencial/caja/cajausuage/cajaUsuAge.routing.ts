import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { CajaUsuAgeComponent } from './componentes/cajaUsuAge.component';

const routes: Routes = [
  { path: '', component: CajaUsuAgeComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CajaUsuAgeRoutingModule {}
