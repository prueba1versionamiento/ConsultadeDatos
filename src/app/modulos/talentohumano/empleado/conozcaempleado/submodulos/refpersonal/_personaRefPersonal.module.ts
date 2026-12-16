import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { PersonaRefPersonalRoutingModule } from './_personaRefPersonal.routing';
import { PersonaRefPersonalComponent } from './componentes/_personaRefPersonal.component';
import { LovPersonasComponent } from '../../../../../../modulos/personas/lov/personas/componentes/lov.personas.component';

@NgModule({
  imports: [SharedModule, PersonaRefPersonalRoutingModule, LovPersonasComponent],
  declarations: [PersonaRefPersonalComponent],
  exports: [PersonaRefPersonalComponent]
})
export class PersonaRefPersonalModule { }
