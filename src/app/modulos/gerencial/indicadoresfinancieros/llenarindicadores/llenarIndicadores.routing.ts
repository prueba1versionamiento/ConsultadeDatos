import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { LlenarIndicadoresComponent } from './componentes/llenarIndicadores.component';



const routes: Routes = [
  { path: '', component: LlenarIndicadoresComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class LlenarIndicadoresRoutingModule {}
