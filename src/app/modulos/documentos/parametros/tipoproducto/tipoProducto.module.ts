import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { DocTipoProductoRoutingModule } from './tipoProducto.routing';

import { DocTipoProductoComponent } from './componentes/tipoProducto.component';


@NgModule({
  imports: [SharedModule, DocTipoProductoRoutingModule ],
  declarations: [DocTipoProductoComponent],
  exports: [DocTipoProductoComponent]
})
export class DocTipoProductoModeloModule { }
