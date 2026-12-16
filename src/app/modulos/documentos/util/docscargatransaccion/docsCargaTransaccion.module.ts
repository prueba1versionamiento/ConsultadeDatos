import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { PdfViewerModule } from 'ng2-pdf-viewer';

import { DocsCargaTransaccionRoutingModule } from './docsCargaTransaccion.routing';
import { FileUploadModule } from 'primeng/fileupload';
import { DocsCargaTransaccionComponent } from './componentes/docsCargaTransaccion.component';
import { DataViewModule } from 'primeng/dataview';
import { DocsCompresionPdfModule } from '../docscompresionpdf/docsCompresionPdf.module';

@NgModule({
    imports: [SharedModule, DocsCargaTransaccionRoutingModule, DataViewModule, FileUploadModule, PdfViewerModule, DocsCompresionPdfModule],
    declarations: [DocsCargaTransaccionComponent],
    exports: [DocsCargaTransaccionComponent]
})
export class DocsCargaTransaccionModule { }
