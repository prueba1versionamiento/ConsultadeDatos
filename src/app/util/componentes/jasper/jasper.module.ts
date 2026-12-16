import { NgModule } from '@angular/core';
import { SharedModule } from '../../../util/shared/shared.module';
import { JasperRoutingModule } from './jasper.routing';
import { NgxExtendedPdfViewerModule } from 'ngx-extended-pdf-viewer';

import { JasperComponent } from './componentes/jasper.component';

@NgModule({
  imports: [SharedModule, JasperRoutingModule, NgxExtendedPdfViewerModule],
  declarations: [JasperComponent],
  exports: [JasperComponent],
})
export class JasperModule { }

