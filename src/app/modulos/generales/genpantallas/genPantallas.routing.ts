import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { GenPantallasComponent } from './componentes/genPantallas.component';

const routes: Routes = [
  { path: '', component: GenPantallasComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class GenPantallasRoutingModule {}
