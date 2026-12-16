import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { MapaRoutingModule } from './mapa.routing';

import { MapaComponent } from './componentes/mapa.component';

@NgModule({
  imports: [SharedModule, MapaRoutingModule],
  declarations: [MapaComponent],
  exports: [MapaComponent],
})
export class MapaModule { }

