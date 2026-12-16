import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { LoteResultadoAgrupadoComponent } from './componentes/_loteResultadoAgrupado.component';

const routes: Routes = [
  { path: '', component: LoteResultadoAgrupadoComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class LoteResultadoAgrupadoRoutingModule {}
