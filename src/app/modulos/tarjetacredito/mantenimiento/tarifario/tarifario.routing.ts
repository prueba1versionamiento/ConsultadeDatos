import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { TarifarioComponent } from './componentes/tarifario.component';

const routes: Routes = [
  {
    path: '', component: TarifarioComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TarifarioRoutingModule { }
