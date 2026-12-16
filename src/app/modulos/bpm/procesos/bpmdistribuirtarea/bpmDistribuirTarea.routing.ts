import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { BpmDistribuirTareaComponent } from './componentes/bpmDistribuirTarea.component';

const routes: Routes = [
  { path: '', component: BpmDistribuirTareaComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BpmDistribuirTareaRoutingModule {}
