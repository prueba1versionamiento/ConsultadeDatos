import { NgModule } from '@angular/core';

import { SharedModule } from '@cima/util/shared/shared.module';
import { FormularioProductoComponent } from './componentes/formulario-producto.component';

@NgModule({
  imports: [SharedModule],
  declarations: [FormularioProductoComponent],
  exports: [FormularioProductoComponent]
})
export class FormularioProductoModule { }
