import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { IndicadoresSucComponent } from './componentes/indicadoresSuc.component';

const routes: Routes = [
  {
    path: '', component: IndicadoresSucComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class IndicadoresSucRoutingModule { }
