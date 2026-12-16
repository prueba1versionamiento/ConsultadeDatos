import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { MovimientosContablesOfflineVistaComponent } from './componentes/movimientosContablesOfflineVista.component';

const routes: Routes = [
    {
        path: '', component: MovimientosContablesOfflineVistaComponent,
    }
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule]
})
export class MovimientosContablesOfflineVistaRoutingModule { }
