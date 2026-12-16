import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { ReportePlantillaComponent } from './componentes/reportePlantilla.component';

const routes: Routes = [
  { path: '', component: ReportePlantillaComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ReportePlantillaRoutingModule {}
