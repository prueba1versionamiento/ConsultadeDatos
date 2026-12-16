import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ConsOrganizacional } from './componentes/consOrganizacional.component';

const routes: Routes = [
  {
    path: '', component: ConsOrganizacional,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ConsOrganizacionalRoutingModule { }
