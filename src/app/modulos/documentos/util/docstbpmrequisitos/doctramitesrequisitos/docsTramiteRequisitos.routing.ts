import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { DocsTramiteRequisitosComponent } from './componentes/docsTramiteRequisitos.component';

const routes: Routes = [
  {
    path: '', component: DocsTramiteRequisitosComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DocsTramiteRequisitosRoutingModule { }
