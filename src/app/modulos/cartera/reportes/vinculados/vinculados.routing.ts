import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { VinculadosComponent } from './componentes/vinculados.component';

const routes: Routes = [
  {
    path: '', component: VinculadosComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})

export class VinculadosRoutingModule { }