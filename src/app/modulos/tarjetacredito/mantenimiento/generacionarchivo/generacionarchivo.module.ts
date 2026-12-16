import { NgModule } from '@angular/core';
import { SharedModule } from '../../../../util/shared/shared.module';
import { GeneracionArchivoRoutingModule } from './generacionarchivo.routing';
import { GeneracionArchivoComponent } from './componentes/generacionarchivo.component';

@NgModule({
  imports: [SharedModule, GeneracionArchivoRoutingModule],
  declarations: [
    GeneracionArchivoComponent
  ]
})
export class GeneracionArchivoModule { }
