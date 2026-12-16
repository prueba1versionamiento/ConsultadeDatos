import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { PersonaComentarioComponent } from './componentes/_personaComentario.component';
import { PersonaComentarioRoutingModule } from './_personaComentario.routing';

@NgModule({
  imports: [SharedModule, PersonaComentarioRoutingModule],
  declarations: [PersonaComentarioComponent],
  exports: [PersonaComentarioComponent]
})
export class PersonaComentarioModule { }
