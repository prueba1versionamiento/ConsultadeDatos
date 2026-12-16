import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { PdfViewerModule } from 'ng2-pdf-viewer';

import { DocsTramitesRoutingModule } from './docsTranmites.routing';
import { FileUploadModule } from 'primeng/fileupload';
import { DocsTramitesComponent } from './componentes/docsTramites.component';
import { DataViewModule } from 'primeng/dataview';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { CompresionPdfComponent } from '@cima/util/componentes/compresionpdf/componenetes/compresionpdf.component';

@NgModule({
    imports: [SharedModule, DocsTramitesRoutingModule, DataViewModule, FileUploadModule, PdfViewerModule, JasperModule, CompresionPdfComponent],
    declarations: [DocsTramitesComponent],
    exports: [DocsTramitesComponent]
})
export class DocsTramitesModule { }
