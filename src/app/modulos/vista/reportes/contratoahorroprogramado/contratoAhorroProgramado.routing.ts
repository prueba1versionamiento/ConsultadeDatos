import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ContratoAhorroProgramadoComponent } from './componentes/contratoAhorroProgramado.component';

const routes: Routes = [
  {
    path: '', component: ContratoAhorroProgramadoComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ContratoAhorroProgramadoRoutingModule { }
