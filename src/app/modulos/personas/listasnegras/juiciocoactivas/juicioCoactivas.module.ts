import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { FileUploadModule } from 'primeng/fileupload';
import { JuicioCoactivasRoutingModule } from './juicioCoactivas.routing';

import { JuicioCoactivasComponent } from './componentes/juicioCoactivas.component';
import { BitacoraComponent } from './componentes/_bitacora.component';
import { BitacoraErroresComponent } from './componentes/_bitacoraErrores.component';


@NgModule({
  imports: [SharedModule, JuicioCoactivasRoutingModule, FileUploadModule],
  declarations: [JuicioCoactivasComponent, BitacoraComponent, BitacoraErroresComponent]
})
export class JuicioCoactivasModule { }
