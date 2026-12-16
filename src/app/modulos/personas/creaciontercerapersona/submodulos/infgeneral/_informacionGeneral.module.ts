import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { InformacionGeneralRoutingModule } from './_informacionGeneral.routing';
import { InformacionGeneralComponent } from './componentes/_informacionGeneral.component';
import { PersonaDetalleComponent } from './componentes/_personaDetalle.component';
import { PersonaNaturalComponent } from './componentes/_personaNatural.component';
import { LovActividadEconomicaComponent } from '@cima/modulos/personas/lov/actividadeconomica/componentes/lov.actividadEconomica.component';

@NgModule({
  imports: [SharedModule, InformacionGeneralRoutingModule, LovActividadEconomicaComponent],
  declarations: [InformacionGeneralComponent, PersonaDetalleComponent, PersonaNaturalComponent],
  exports: [InformacionGeneralComponent, PersonaDetalleComponent, PersonaNaturalComponent]
})
export class InformacionGeneralModule { }
