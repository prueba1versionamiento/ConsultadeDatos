import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { DocsCargaTransaccionComponent } from './componentes/docsCargaTransaccion.component';

const routes: Routes = [
    {
        path: '', component: DocsCargaTransaccionComponent,
    }
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule]
})
export class DocsCargaTransaccionRoutingModule { }
