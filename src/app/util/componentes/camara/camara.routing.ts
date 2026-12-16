import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { CamaraComponent } from './componentes/camara.component';

const routes: Routes = [
  {
    path: '', component: CamaraComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CamaraRoutingModule {}
