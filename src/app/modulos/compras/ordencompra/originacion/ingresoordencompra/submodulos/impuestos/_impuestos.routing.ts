import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { ImpuestoDetalleComponent } from './componentes/_impuestoDetalle.component';

const routes: Routes = [
    {
        path: '', component: ImpuestoDetalleComponent,
    }
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule]
})
export class ImpuestosRoutingModule { }
