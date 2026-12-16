import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { ContribuyenteContratoRoutingModule } from './contribuyentecontrato.routing';
import { ContribuyenteContratoComponent } from './componentes/contribuyentecontrato.component';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { LovEmpleadoComponent } from '@cima/modulos/talentohumano/lov/empleado/componentes/lov.empleado.component';




@NgModule({
  imports: [SharedModule, ContribuyenteContratoRoutingModule, JasperModule, LovEmpleadoComponent],
  declarations: [ContribuyenteContratoComponent]
})
export class ContribuyenteContratoModule { }
