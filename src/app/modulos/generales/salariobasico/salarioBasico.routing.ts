import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { SalarioBasicoComponent } from './componentes/salarioBasico.component';

const routes: Routes = [
  { path: '', component: SalarioBasicoComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SalarioBasicoRoutingModule {}
