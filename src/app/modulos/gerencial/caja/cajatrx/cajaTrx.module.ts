import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { CajaTrxRoutingModule } from './cajaTrx.routing';

import { CajaTrxComponent } from './componentes/cajaTrx.component';
import { LovAgenciasComponent } from '@cima/modulos/generales/lov/oficinas/componentes/lov.agencias.component';
import { ChartModule } from 'primeng/chart';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';

@NgModule({
  imports: [SharedModule, CajaTrxRoutingModule, LovAgenciasComponent, ChartModule, LovUsuariosComponent],
  declarations: [CajaTrxComponent]
})
export class CajaTrxModule { }
