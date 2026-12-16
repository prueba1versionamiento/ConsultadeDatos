import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { FirmantesComponent } from './componentes/_firmantes.component';

const routes: Routes = [
  { path: '', component: FirmantesComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class FirmantesRoutingModule {}
