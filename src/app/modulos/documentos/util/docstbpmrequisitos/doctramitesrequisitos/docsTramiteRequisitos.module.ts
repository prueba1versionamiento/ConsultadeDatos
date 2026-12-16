import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { PdfViewerModule } from 'ng2-pdf-viewer';

import { DocsTramiteRequisitosRoutingModule } from './docsTramiteRequisitos.routing';
import { FileUploadModule } from 'primeng/fileupload';
import { DocsTramiteRequisitosComponent } from './componentes/docsTramiteRequisitos.component';
import { DataViewModule } from 'primeng/dataview';
import { CardModule } from 'primeng/card';
import { AccordionModule } from 'primeng/accordion';
import { ChipModule } from 'primeng/chip';
import { CommonModule } from '@angular/common';
import { UtilDocsRequisitoModule } from '../utilDocsRequisitos/utilDocsRequisito.module';

@NgModule({
    imports: [SharedModule, DocsTramiteRequisitosRoutingModule, DataViewModule, FileUploadModule, PdfViewerModule, CardModule, AccordionModule, ChipModule, CommonModule, UtilDocsRequisitoModule],
    declarations: [DocsTramiteRequisitosComponent],
    exports: [DocsTramiteRequisitosComponent]
})
export class DocsTramiteRequisitosModule { }
