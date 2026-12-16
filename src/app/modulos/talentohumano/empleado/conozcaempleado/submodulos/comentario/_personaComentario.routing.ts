import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { PersonaComentarioComponent } from './componentes/_personaComentario.component';

const routes: Routes = [
  {
    path: '', component: PersonaComentarioComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PersonaComentarioRoutingModule { }
