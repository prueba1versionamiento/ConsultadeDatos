import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { DocsCargaDocumentoComponent } from '@cima/modulos/documentos/util/docscargadocumento/componentes/docsCargaDocumento.component';

const routes: Routes = [
  { path: '', component: DocsCargaDocumentoComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DocsCargaDocumentoRoutingModule {}
