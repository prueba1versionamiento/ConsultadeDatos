import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { PuntoEmisionComponent } from './componentes/puntoEmision.component';

const routes: Routes = [
    {
        path: '', component: PuntoEmisionComponent,
    }
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule]
})
export class PuntoEmisionRoutingModule { }
