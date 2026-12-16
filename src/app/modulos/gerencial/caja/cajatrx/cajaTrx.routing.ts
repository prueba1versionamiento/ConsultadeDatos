import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { CajaTrxComponent } from './componentes/cajaTrx.component';

const routes: Routes = [
  { path: '', component: CajaTrxComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CajaTrxRoutingModule {}
