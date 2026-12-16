import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { LovCatalogoMateriaPrimaComponent } from './componentes/lov.catalogoMateriaPrima.component';

const routes: Routes = [
    {
        path: '', component: LovCatalogoMateriaPrimaComponent,
    }
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule]
})
export class LovCatalogoMateriaPrimaRoutingModule { }
