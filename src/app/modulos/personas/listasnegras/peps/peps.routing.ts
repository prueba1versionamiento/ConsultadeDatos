import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { PepsComponent } from './componentes/peps.component';

const routes: Routes = [
  { path: '', component: PepsComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PepsRoutingModule {}
