import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { LovServiciosEmpresaComponent } from './componentes/lov.servicio.component';

const routes: Routes = [
  {
    path: '', component: LovServiciosEmpresaComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class LovServiciosEmpresaRoutingModule { }
