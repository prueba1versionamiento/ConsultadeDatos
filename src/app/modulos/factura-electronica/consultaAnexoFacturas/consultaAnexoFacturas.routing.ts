import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ConsultaAnexoFacturasComponent } from './componentes/consultaAnexoFacturas.component';

const routes: Routes = [
    {
        path: '', component: ConsultaAnexoFacturasComponent,
    }
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule]
})
export class ConsultaAnexoFacturasRoutingModule { }