import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { CuestionarioSegDesgravamenTarjetaComponent } from './componentes/cuestionarioSegDesgravamenTarjeta.component';


const routes: Routes = [
  {
    path: '', component: CuestionarioSegDesgravamenTarjetaComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CuestionarioSegDesgravamentRoutingModule { }
