import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { ProveedorContratoComponent } from './componentes/proveedorcontrato.component';

const routes: Routes = [
    {
        path: '', component: ProveedorContratoComponent,
    }
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule]
})
export class ProveedorContratoRoutingModule { }
