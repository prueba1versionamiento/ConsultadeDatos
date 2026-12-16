import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { PdfViewerModule } from 'ng2-pdf-viewer';

import { DocsExtraerPaginasRoutingModule } from './docsExtraerPaginas.routing';
import { FileUploadModule } from 'primeng/fileupload';
import { DocsExtraerPaginasComponent } from './componentes/docsExtraerPaginas.component';
import { DataViewModule } from 'primeng/dataview';

@NgModule({
  imports: [SharedModule, DocsExtraerPaginasRoutingModule, DataViewModule, FileUploadModule, PdfViewerModule],
  declarations: [DocsExtraerPaginasComponent],
  exports: [DocsExtraerPaginasComponent]
})
export class DocsExtraerPaginasModule { }
