import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { VerificarInformacionJuridicasComponent } from './componentes/verificarInformacionJuridicas.component';


const routes: Routes = [
  {
    path: '', component: VerificarInformacionJuridicasComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class VerificarInformacionJuridicasRoutingModule { }
