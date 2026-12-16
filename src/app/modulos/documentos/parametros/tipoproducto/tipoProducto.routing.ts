import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { DocTipoProductoComponent } from './componentes/tipoProducto.component';

const routes: Routes = [
  { path: '', component: DocTipoProductoComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DocTipoProductoRoutingModule {}
