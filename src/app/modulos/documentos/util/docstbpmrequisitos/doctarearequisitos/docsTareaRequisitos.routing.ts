import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { DocsTareaRequisitosComponent } from './componentes/docsTareaRequisitos.component';

const routes: Routes = [
  {
    path: '', component: DocsTareaRequisitosComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DocsTareaRequisitosRoutingModule { }
