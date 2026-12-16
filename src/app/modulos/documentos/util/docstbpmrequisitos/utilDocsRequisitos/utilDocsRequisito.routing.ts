import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { SubirDocsRequisitoComponent } from './componentes/subirdocsrequisito.component';


const routes: Routes = [
  {
    path: '', component: SubirDocsRequisitoComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class UtilDocsRequisitoRoutingModule { }
