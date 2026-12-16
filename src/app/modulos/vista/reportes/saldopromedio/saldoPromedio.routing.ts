import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { SaldoPromedioComponent } from './componentes/saldoPromedio.component';

const routes: Routes = [
  { path: '', component: SaldoPromedioComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SaldoPromedioRoutingModule {}
