import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { PdfViewerModule } from 'ng2-pdf-viewer';

import { DocsCompresionPdfRoutingModule } from './docsCompresionPdf.routing';
import { FileUploadModule } from 'primeng/fileupload';
import { DocsCompresionPdfComponent } from './componentes/docsCompresionPdf.component';
import { CompresionPdfComponent } from '@cima/util/componentes/compresionpdf/componenetes/compresionpdf.component';

@NgModule({
    imports: [SharedModule, DocsCompresionPdfRoutingModule, FileUploadModule, PdfViewerModule, CompresionPdfComponent],
    declarations: [DocsCompresionPdfComponent],
    exports: [DocsCompresionPdfComponent]
})
export class DocsCompresionPdfModule { }
