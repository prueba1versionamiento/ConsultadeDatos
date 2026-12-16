import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { JuicioCoactivasComponent } from './componentes/juicioCoactivas.component';

const routes: Routes = [
  {
    path: '', component: JuicioCoactivasComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class JuicioCoactivasRoutingModule { }
