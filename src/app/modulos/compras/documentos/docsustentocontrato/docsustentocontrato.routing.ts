import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { DocSustentoContratoComponent } from './componentes/docsustentocontrato.component';

const routes: Routes = [
  {
    path: '', component: DocSustentoContratoComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DocSustentoContratoRoutingModule { }
