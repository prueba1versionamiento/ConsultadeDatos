import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { MovimientosContablesOfflineVistaRoutingModule } from './movimientosContablesOfflineVista.routing';

import { MovimientosContablesOfflineVistaComponent } from './componentes/movimientosContablesOfflineVista.component';

import { LovTransaccionesComponent } from '../../../generales/lov/transacciones/componentes/lov.transacciones.component';
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';

@NgModule({
    imports: [SharedModule, MovimientosContablesOfflineVistaRoutingModule, LovOperVistaComponent, LovTransaccionesComponent],
    declarations: [MovimientosContablesOfflineVistaComponent]
})
export class MovimientosContablesOfflineVistaModule { }
