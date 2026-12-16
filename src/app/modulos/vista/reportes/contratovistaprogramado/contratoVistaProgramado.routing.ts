import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ContratoVistaProgramadoComponent } from './componentes/contratoVistaProgramado.component';

const routes: Routes = [
    {
        path: '', component: ContratoVistaProgramadoComponent,
    }
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule]
})
export class ContratoVistaProgramadoRoutingModule { }
