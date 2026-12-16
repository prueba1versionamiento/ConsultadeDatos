import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { DocsTramitesComponent } from './componentes/docsTramites.component';

const routes: Routes = [
  {
    path: '', component: DocsTramitesComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DocsTramitesRoutingModule { }
