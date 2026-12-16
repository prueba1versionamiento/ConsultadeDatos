import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { FiguraGeoRoutingModule } from '@cima/modulos/geografico/util/figurageo/figuraGeo.routing';

import { FiguraGeoComponent } from '@cima/modulos/geografico/util/figurageo/componentes/figuraGeo.component';

@NgModule({
  imports: [SharedModule, FiguraGeoRoutingModule],
  declarations: [FiguraGeoComponent],
  exports: [FiguraGeoComponent],
})
export class FiguraGeoModule { }

