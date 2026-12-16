import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { GeneracionArchivoComponent } from './componentes/generacionarchivo.component';

const routes: Routes = [
  {
    path: '', component: GeneracionArchivoComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class GeneracionArchivoRoutingModule { }
