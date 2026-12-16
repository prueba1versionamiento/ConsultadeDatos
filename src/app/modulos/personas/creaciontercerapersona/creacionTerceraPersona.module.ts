import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { CreacionTerceraPersonaRoutingModule } from './creacionTerceraPersona.routing';

import { LovPersonasComponent } from '../../personas/lov/personas/componentes/lov.personas.component';
import { LovActividadEconomicaComponent } from '../../personas/lov/actividadeconomica/componentes/lov.actividadEconomica.component';
import { InformacionGeneralModule } from './submodulos/infgeneral/_informacionGeneral.module';

import { CreacionTerceraPersonaComponent } from './componentes/creacionTerceraPersona.component';


@NgModule({
  imports: [SharedModule, CreacionTerceraPersonaRoutingModule, LovPersonasComponent, InformacionGeneralModule, LovActividadEconomicaComponent],
  exports: [CreacionTerceraPersonaComponent],
  declarations: [CreacionTerceraPersonaComponent]
})
export class CreacionTerceraPersonaModule { }
