import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { DocsPanelDocumentosComponent } from './componentes/docsPanelDocumentos.component';

const routes: Routes = [
  { path: '', component: DocsPanelDocumentosComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DocsPanelDocumentosRoutingModule {}
