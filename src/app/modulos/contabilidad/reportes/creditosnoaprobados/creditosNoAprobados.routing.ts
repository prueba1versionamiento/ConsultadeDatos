import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { CreditosNoAprobadosComponent } from './componentes/creditosNoAprobados.component';

const routes: Routes = [
  { path: '', component: CreditosNoAprobadosComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CreditosNoAprobadosRoutingModule {}
