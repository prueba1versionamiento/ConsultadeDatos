import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { MayoresDepositantesAhorrosComponent } from './componentes/mayoresDepositantesAhorros.component';

const routes: Routes = [
  { path: '', component: MayoresDepositantesAhorrosComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MayoresDepositantesAhorrosRoutingModule {}
