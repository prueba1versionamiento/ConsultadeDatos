import { SelectButtonModule } from 'primeng/selectbutton';
import { TagModule } from 'primeng/tag';
import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { ProveedorContratoRoutingModule } from './proveedorcontrato.routing';
import { ProveedorContratoComponent } from './componentes/proveedorcontrato.component';
import { LovProveedorComponent } from '@cima/modulos/proveedores/lov/proveedor/componentes/lov.proveedor.component';
import { LovEmpleadoCargoComponent } from '@cima/modulos/talentohumano/lov/empleadocargo/componentes/lov.empleadoCargo.component';
import { LovEmpleadoComponent } from '@cima/modulos/talentohumano/lov/empleado/componentes/lov.empleado.component';

@NgModule({
    imports: [SharedModule, ProveedorContratoRoutingModule, SelectButtonModule, LovProveedorComponent, LovEmpleadoCargoComponent, LovEmpleadoComponent, TagModule],
    declarations: [ProveedorContratoComponent]
})
export class ProveedorContratoModule { }
