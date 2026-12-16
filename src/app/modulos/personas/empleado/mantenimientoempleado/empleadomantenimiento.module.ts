import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { EmpleadomantenimientoRoutingModule } from './empleadomantenimiento.routing';

import { EmpleadomantenimientoComponent } from './componentes/empleadomantenimiento.component';
import { LovPersonasComponent } from '../../lov/personas/componentes/lov.personas.component';

@NgModule({
  imports: [SharedModule, EmpleadomantenimientoRoutingModule, LovPersonasComponent],
  declarations: [EmpleadomantenimientoComponent]
})
export class EmpleadomantenimientoModule { }
