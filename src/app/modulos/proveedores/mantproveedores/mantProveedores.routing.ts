import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { MantProveedoresComponent } from './componentes/mantProveedores.component';

const routes: Routes = [
  {
    path: '', component: MantProveedoresComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MantProveedoresRoutingModule { }
