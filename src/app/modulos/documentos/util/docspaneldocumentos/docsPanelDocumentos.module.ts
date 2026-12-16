import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { PdfViewerModule } from 'ng2-pdf-viewer';

import { DocsPanelDocumentosRoutingModule } from './docsPanelDocumentos.routing';
import { FileUploadModule } from 'primeng/fileupload';
import { DocsPanelDocumentosComponent } from './componentes/docsPanelDocumentos.component';
import { DataViewModule } from 'primeng/dataview';



@NgModule({
  imports: [SharedModule, DocsPanelDocumentosRoutingModule, DataViewModule, FileUploadModule, PdfViewerModule],
  declarations: [DocsPanelDocumentosComponent],
  exports: [DocsPanelDocumentosComponent]
})
export class DocsPanelDocumentosModule { }
