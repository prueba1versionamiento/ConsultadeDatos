import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ParametrizacionServicioComponent } from './componentes/parametrizacionservicio.component';

const routes: Routes = [
  {
    path: '', component: ParametrizacionServicioComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ParametrizacionServicioRoutingModule { }
