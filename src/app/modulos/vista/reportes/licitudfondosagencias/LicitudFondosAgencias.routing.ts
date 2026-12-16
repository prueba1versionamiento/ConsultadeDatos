import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { LicitudFondosAgenciasComponent } from './componentes/LicitudFondosAgencias.component';

const routes: Routes = [
    {
        path: '', component: LicitudFondosAgenciasComponent,
    }
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule]
})
export class LicitudFondosAgenciasRoutingModule { }
