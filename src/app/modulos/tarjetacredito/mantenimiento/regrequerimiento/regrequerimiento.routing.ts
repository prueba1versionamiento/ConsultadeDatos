import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { RegRequerimientoComponent } from './componentes/regrequerimiento.component';

const routes: Routes = [
  {
    path: '', component: RegRequerimientoComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class RegRequerimientoRoutingModule { }
