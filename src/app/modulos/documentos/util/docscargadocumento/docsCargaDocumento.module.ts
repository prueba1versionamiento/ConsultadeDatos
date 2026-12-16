import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { PdfViewerModule } from 'ng2-pdf-viewer';
import { DocsCargaDocumentoRoutingModule } from '@cima/modulos/documentos/util/docscargadocumento/docsCargaDocumento.routing';

import {FileUploadModule} from 'primeng/fileupload';
import { DocsCargaDocumentoComponent } from '@cima/modulos/documentos/util/docscargadocumento/componentes/docsCargaDocumento.component';

@NgModule({
  imports: [SharedModule, DocsCargaDocumentoRoutingModule, FileUploadModule, PdfViewerModule],
  declarations: [DocsCargaDocumentoComponent],
  exports: [DocsCargaDocumentoComponent]
})
export class DocsCargaDocumentoModule { }
