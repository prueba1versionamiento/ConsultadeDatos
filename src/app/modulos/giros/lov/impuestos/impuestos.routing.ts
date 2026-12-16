import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { LovImpuestosGirosComponent } from './componentes/lov.impuestos.component';

const routes: Routes = [
  {
    path: '', component: LovImpuestosGirosComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class LovImpuestosGirosRoutingModule { }
