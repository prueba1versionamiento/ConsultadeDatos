import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { PdfViewerModule } from 'ng2-pdf-viewer';

import { DocsTransaccionRoutingModule } from './docsTransaccion.routing';
import { FileUploadModule } from 'primeng/fileupload';
import { DocsTransaccionComponent } from './componentes/docsTransaccion.component';
import { DataViewModule } from 'primeng/dataview';
import { CompresionPdfComponent } from '@cima/util/componentes/compresionpdf/componenetes/compresionpdf.component';

@NgModule({
  imports: [SharedModule, DocsTransaccionRoutingModule, DataViewModule, FileUploadModule, PdfViewerModule, CompresionPdfComponent],
  declarations: [DocsTransaccionComponent],
  exports: [DocsTransaccionComponent]
})
export class DocsTransaccionModule { }
