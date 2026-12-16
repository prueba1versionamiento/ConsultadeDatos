import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { CarRecepcionDocumentosSucursalRoutingModule } from './car.recepcionDocumentosSucursal.routing';

import { CarRecepcionDocumentosSucursalComponent } from './componentes/car.recepcionDocumentosSucursal.component';
import { LovDocumentoTransferenciaComponent } from '@cima/modulos/custodio/lov/lovdocumentotransferencia/componentes/lov.documentoTransferencia.component';

@NgModule({
  imports: [SharedModule, CarRecepcionDocumentosSucursalRoutingModule, LovDocumentoTransferenciaComponent],
  declarations: [CarRecepcionDocumentosSucursalComponent]
})
export class CarRecepcionDocumentosSucursalModule { }
