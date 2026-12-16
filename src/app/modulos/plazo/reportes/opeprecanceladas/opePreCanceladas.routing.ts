import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { OpePreCanceladasComponent } from './componentes/opePreCanceladas.component';

const routes: Routes = [
  { path: '', component: OpePreCanceladasComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class OpePreCanceladasRoutingModule {}
