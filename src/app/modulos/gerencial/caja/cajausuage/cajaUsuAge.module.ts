import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { CajaUsuAgeRoutingModule } from './cajaUsuAge.routing';

import { CajaUsuAgeComponent } from './componentes/cajaUsuAge.component';
import { LovAgenciasComponent } from '@cima/modulos/generales/lov/oficinas/componentes/lov.agencias.component';
import { ChartModule } from 'primeng/chart';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { LovTransaccionesComponent } from '@cima/modulos/generales/lov/transacciones/componentes/lov.transacciones.component';

@NgModule({
  imports: [SharedModule, CajaUsuAgeRoutingModule, LovAgenciasComponent, ChartModule, LovUsuariosComponent,
    LovTransaccionesComponent],
  declarations: [CajaUsuAgeComponent]
})
export class CajaUsuAgeModule { }
