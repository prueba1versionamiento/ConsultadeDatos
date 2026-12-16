import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { EnrolaHuellaRoutingModule } from './enrolaHuella.routing';
import { EnrolaHuellaComponent } from './componentes/enrolaHuella.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';

@NgModule({
  imports: [SharedModule, EnrolaHuellaRoutingModule, LovPersonasComponent],
  declarations: [EnrolaHuellaComponent],
  exports: [EnrolaHuellaComponent]
})
export class EnrolaHuellaModule { }
