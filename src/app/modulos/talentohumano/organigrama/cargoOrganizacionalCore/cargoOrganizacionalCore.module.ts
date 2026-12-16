import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';

import { CargoOrganizacionalCoreComponent } from './componentes/cargoOrganizacionalCore.component';
import { TreeTableModule } from 'primeng/treetable';
import { AccionesArbolComponent } from '@cima/util/componentes/accionesarbol/componentes/accionesArbol.component';

@NgModule({
  imports: [SharedModule, AccionesArbolComponent, TreeTableModule],
  declarations: [CargoOrganizacionalCoreComponent],
  exports: [CargoOrganizacionalCoreComponent]
})
export class CargoOrganizacionalCoreModule { }
