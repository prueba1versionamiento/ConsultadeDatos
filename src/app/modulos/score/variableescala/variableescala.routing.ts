import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { VariableEscalaComponent } from './componentes/variableescala.component';

const routes: Routes = [
  {
    path: '', component: VariableEscalaComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class VariableEscalaRoutingModule { }


