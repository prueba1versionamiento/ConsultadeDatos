import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { PersonaTrabajoRoutingModule } from './_personaTrabajo.routing';
import { PersonaTrabajoComponent } from './componentes/_personaTrabajo.component';
import { LovActividadEconomicaComponent } from '@cima/modulos/generales/lov/actividadeconomica/componentes/lov.actividadEconomica.component';

@NgModule({
  imports: [SharedModule, PersonaTrabajoRoutingModule, LovActividadEconomicaComponent],
  declarations: [PersonaTrabajoComponent],
  exports: [PersonaTrabajoComponent]
})
export class PersonaTrabajoModule { }
