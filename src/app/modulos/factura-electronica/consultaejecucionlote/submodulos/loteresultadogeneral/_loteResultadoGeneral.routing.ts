import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { LoteResultadoGeneralComponent } from './componentes/_loteResultadoGeneral.component';

const routes: Routes = [
  { path: '', component: LoteResultadoGeneralComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class LoteResultadoGeneralRoutingModule {}
