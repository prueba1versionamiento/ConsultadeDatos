import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { IndicadoresCiaComponent } from './componentes/indicadoresCia.component';

const routes: Routes = [
  {
    path: '', component: IndicadoresCiaComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class IndicadoresCiaRoutingModule { }
