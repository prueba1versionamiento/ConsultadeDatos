import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';

import { CargoOrganizacionalComponent } from './componentes/cargoOrganizacional.component';

@NgModule({
  imports: [SharedModule],
  declarations: [CargoOrganizacionalComponent],
  exports: [CargoOrganizacionalComponent]
})
export class CargoOrganizacionalModule { }
