import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { FiguraGeoComponent } from '@cima/modulos/geografico/util/figurageo/componentes/figuraGeo.component';

const routes: Routes = [
  {
    path: '', component: FiguraGeoComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class FiguraGeoRoutingModule {}
