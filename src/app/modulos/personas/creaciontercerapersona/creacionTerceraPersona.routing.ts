import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { CreacionTerceraPersonaComponent } from './componentes/creacionTerceraPersona.component';

const routes: Routes = [
  {
    path: '', component: CreacionTerceraPersonaComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CreacionTerceraPersonaRoutingModule { }
