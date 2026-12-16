import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { CarRecepcionDocumentosSucursalComponent } from './componentes/car.recepcionDocumentosSucursal.component';

const routes: Routes = [
  {
    path: '', component: CarRecepcionDocumentosSucursalComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CarRecepcionDocumentosSucursalRoutingModule { }
