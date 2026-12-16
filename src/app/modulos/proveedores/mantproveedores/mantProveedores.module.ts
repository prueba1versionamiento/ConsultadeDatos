import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { MantProveedoresRoutingModule } from './mantProveedores.routing';

import { MantProveedoresComponent } from './componentes/mantProveedores.component';
import { LovProveedorComponent } from '@cima/modulos/proveedores/lov/proveedor/componentes/lov.proveedor.component';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { NgxMaskDirective, NgxMaskPipe } from 'ngx-mask';
import { ProveedorJuridicoComprasComponent } from '../proveedorjuridico/componentes/proveedorJuridico.component';
import { ProveedorNaturalComponent } from '../proveedornatural/componentes/proveedorNatural.component';

@NgModule({
  imports: [SharedModule, MantProveedoresRoutingModule, LovProveedorComponent, ProveedorNaturalComponent, ProveedorJuridicoComprasComponent,
    JasperModule, NgxMaskDirective, NgxMaskPipe],
  declarations: [MantProveedoresComponent]
})
export class MantProveedoresModule { }
