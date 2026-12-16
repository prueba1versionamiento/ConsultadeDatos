import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { PdfViewerModule } from 'ng2-pdf-viewer';

import { DocsTareaRequisitosRoutingModule } from './docsTareaRequisitos.routing';
import { FileUploadModule } from 'primeng/fileupload';
import { DocsTareaRequisitosComponent } from './componentes/docsTareaRequisitos.component';
import { DataViewModule } from 'primeng/dataview';
import { CardModule } from 'primeng/card';
import { AccordionModule } from 'primeng/accordion';
import { ChipModule } from 'primeng/chip';
import { CommonModule } from '@angular/common';
import { UtilDocsRequisitoModule } from '../utilDocsRequisitos/utilDocsRequisito.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@NgModule({
    imports: [SharedModule, DocsTareaRequisitosRoutingModule, DataViewModule, FileUploadModule, PdfViewerModule, CardModule, AccordionModule, ChipModule, CommonModule, UtilDocsRequisitoModule, JasperModule],
    declarations: [DocsTareaRequisitosComponent],
    exports: [DocsTareaRequisitosComponent]
})
export class DocsTareaRequisitosModule { }
