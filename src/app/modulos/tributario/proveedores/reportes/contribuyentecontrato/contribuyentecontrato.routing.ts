import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { ContribuyenteContratoComponent } from './componentes/contribuyentecontrato.component';


const routes: Routes = [
  {
    path: '', component: ContribuyenteContratoComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ContribuyenteContratoRoutingModule { }
