import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { FacetecAvalBuroComponent } from './componentes/facetecAvalBuro.component';

const routes: Routes = [
  {
    path: '', component: FacetecAvalBuroComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class FaceTecAvalBuroRoutingModule { }
