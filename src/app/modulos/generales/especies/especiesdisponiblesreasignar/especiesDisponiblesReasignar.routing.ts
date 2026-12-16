import { EspeciesDisponiblesReasignarComponent } from './componentes/especiesDisponiblesReasignar.component';
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

const routes: Routes = [
    {
        path: '', component: EspeciesDisponiblesReasignarComponent,
    }
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule]
})
export class EspeciesDisponiblesReasignarRoutingModule { }
