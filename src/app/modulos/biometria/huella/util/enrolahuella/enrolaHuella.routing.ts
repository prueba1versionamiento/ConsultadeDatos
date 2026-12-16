import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { EnrolaHuellaComponent } from './componentes/enrolaHuella.component';

const routes: Routes = [
  {
    path: '', component: EnrolaHuellaComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class EnrolaHuellaRoutingModule { }
