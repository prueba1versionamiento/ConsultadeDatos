import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { DocsTransaccionComponent } from './componentes/docsTransaccion.component';

const routes: Routes = [
  { path: '', component: DocsTransaccionComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DocsTransaccionRoutingModule {}
