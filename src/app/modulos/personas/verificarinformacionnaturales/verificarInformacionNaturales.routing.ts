import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { VerificarInformacionNaturalesComponent } from './componentes/verificarInformacionNaturales.component';

const routes: Routes = [
  {
    path: '', component: VerificarInformacionNaturalesComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class VerificarInformacionNaturalesRoutingModule { }
