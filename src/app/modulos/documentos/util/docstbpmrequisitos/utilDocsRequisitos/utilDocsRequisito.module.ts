import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { PdfViewerModule } from 'ng2-pdf-viewer';

import { DataViewModule } from 'primeng/dataview';
import { CardModule } from 'primeng/card';
import { AccordionModule } from 'primeng/accordion';
import { ChipModule } from 'primeng/chip';
import { CommonModule } from '@angular/common';
import { SubirDocsRequisitoComponent } from './componentes/subirdocsrequisito.component';
import { UtilDocsRequisitoRoutingModule } from './utilDocsRequisito.routing';
import { TabDocsRequisitoComponent } from './componentes/tabdocsrequisitos';
import { DocsExtraerPaginasModule } from '../../docsextraerpaginas/docsExtraerPaginas.module';
import { FileUploadModule } from 'primeng/fileupload';
import { CompresionPdfComponent } from '@cima/util/componentes/compresionpdf/componenetes/compresionpdf.component';
import { DocumentoCabeceraComponent } from './componentes/documentocabecera';

@NgModule({
    imports: [SharedModule, UtilDocsRequisitoRoutingModule, DataViewModule, FileUploadModule, PdfViewerModule, CardModule, AccordionModule, ChipModule, CommonModule, DocsExtraerPaginasModule, CompresionPdfComponent],
    declarations: [SubirDocsRequisitoComponent, TabDocsRequisitoComponent, DocumentoCabeceraComponent],
    exports: [SubirDocsRequisitoComponent, TabDocsRequisitoComponent, DocumentoCabeceraComponent]
})
export class UtilDocsRequisitoModule { }
