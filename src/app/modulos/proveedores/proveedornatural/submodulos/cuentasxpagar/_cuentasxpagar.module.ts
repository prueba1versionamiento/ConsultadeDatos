import { SharedModule } from '@cima/util/shared/shared.module';
import { NgModule } from '@angular/core';
import { CxpProveedorComponent } from './componentes/_cuentasxpagar.component';
import { CxpProveedorRoutingModule } from './_cuentasxpagar.routing';
import { LovOperacionVistaComponent } from '@cima/modulos/vista/lov/operacion/componentes/lov.operacionVista.component';
import { NgxMaskDirective, NgxMaskPipe } from 'ngx-mask';

@NgModule({
  imports: [SharedModule, CxpProveedorRoutingModule, LovOperacionVistaComponent, NgxMaskDirective, NgxMaskPipe],
  declarations: [CxpProveedorComponent],
  exports: [CxpProveedorComponent]
})
export class CxpProveedorModule { }
