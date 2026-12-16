import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { LovOperCarteraLegalComponent } from '@cima/modulos/cartera/lov/operacionlegal/componentes/lov.operCarteraLegal.component';


const routes: Routes = [
    {
        path: '', component: LovOperCarteraLegalComponent,
    }
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule]
})
export class LovOperCarteraLegalRoutingModule { }
