import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { CambiosEnElPatrimonioComponent } from './componentes/cambiosEnElPatrimonio.component';

const routes: Routes = [
  { path: '', component: CambiosEnElPatrimonioComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CambiosEnElPatrimonioRoutingModule {}
