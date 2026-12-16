import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { DocsCompresionPdfComponent } from './componentes/docsCompresionPdf.component';

const routes: Routes = [
    {
        path: '', component: DocsCompresionPdfComponent,
    }
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule]
})
export class DocsCompresionPdfRoutingModule { }
