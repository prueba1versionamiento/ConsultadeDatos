import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { PrecancelacionTasaComponent } from './componentes/precancelacionTasa.component';

const routes: Routes = [
  {
    path: '', component: PrecancelacionTasaComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PrecancelacionTasaRoutingModule { }
