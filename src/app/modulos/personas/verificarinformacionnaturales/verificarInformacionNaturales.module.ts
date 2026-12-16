import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { LovPersonasComponent } from '../../personas/lov/personas/componentes/lov.personas.component';

import { VerificarInformacionNaturalesComponent } from './componentes/verificarInformacionNaturales.component';
import { VerificarInformacionNaturalesRoutingModule } from './verificarInformacionNaturales.routing';
import { PersonaDireccionComponent } from '../creacionnaturales/submodulos/direccion/componentes/_personaDireccion.component';
import { PersonaBalanceComponent } from '../creacionnaturales/submodulos/balance/componentes/_personaBalance.component';
import { PersonaRefComercialComponent } from '../creacionnaturales/submodulos/refcomercial/componentes/_personaRefComercial.component';
import { PersonaRefPersonalComponent } from '../creacionnaturales/submodulos/refpersonal/componentes/_personaRefPersonal.component';
import { ScrollPanelModule } from 'primeng/scrollpanel';
import { InformacionGeneralComponent } from '../creacionnaturales/submodulos/infgeneral/componentes/_informacionGeneral.component';
import { PersonaDetalleComponent } from '../creacionnaturales/submodulos/infgeneral/componentes/_personaDetalle.component';
import { PersonaNaturalComponent } from '../creacionnaturales/submodulos/infgeneral/componentes/_personaNatural.component';

@NgModule({
  imports: [SharedModule, VerificarInformacionNaturalesRoutingModule, LovPersonasComponent, PersonaRefComercialComponent, PersonaRefPersonalComponent, PersonaDireccionComponent,
    PersonaBalanceComponent, InformacionGeneralComponent, PersonaDetalleComponent, PersonaNaturalComponent, ScrollPanelModule
  ],
  declarations: [VerificarInformacionNaturalesComponent],
  exports: [VerificarInformacionNaturalesComponent]
})
export class VerificarInformacionNaturalesModule { }