import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { DocsExtraerPaginasComponent } from './componentes/docsExtraerPaginas.component';

const routes: Routes = [
  {
    path: '', component: DocsExtraerPaginasComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DocsExtraerPaginasRoutingModule { }
