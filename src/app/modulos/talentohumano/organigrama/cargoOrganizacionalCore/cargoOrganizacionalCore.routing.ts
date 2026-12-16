import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { CargoOrganizacionalCoreComponent } from './componentes/cargoOrganizacionalCore.component';

const routes: Routes = [
  {
    path: '', component: CargoOrganizacionalCoreComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CargoOrganizacionalCoreRoutingModule { }
