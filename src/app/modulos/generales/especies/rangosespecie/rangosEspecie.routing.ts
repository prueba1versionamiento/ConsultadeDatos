import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { RangosEspecieComponent } from './componentes/rangosEspecie.component';

const routes: Routes = [
    {
        path: '', component: RangosEspecieComponent,
    }
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule]
})
export class RangosEspecieRoutingModule { }
