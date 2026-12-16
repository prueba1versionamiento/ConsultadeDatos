import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { EmpleadomantenimientoComponent } from './componentes/empleadomantenimiento.component';

const routes: Routes = [
  { path: '', component: EmpleadomantenimientoComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class EmpleadomantenimientoRoutingModule {}
