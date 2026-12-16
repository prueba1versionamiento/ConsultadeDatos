import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { IngresoRoutingModule } from './ingreso.routing';
import { IngresoComponent } from './componentes/ingreso.component';
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';




@NgModule({
  imports: [SharedModule, IngresoRoutingModule, LovOperVistaComponent],
  declarations: [IngresoComponent]
})
export class IngresoModule { }
