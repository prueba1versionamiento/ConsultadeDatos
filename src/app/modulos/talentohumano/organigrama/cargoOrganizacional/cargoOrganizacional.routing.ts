import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { CargoOrganizacionalComponent } from './componentes/cargoOrganizacional.component';

const routes: Routes = [
  {
    path: '', component: CargoOrganizacionalComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CargoOrganizacionalRoutingModule { }
