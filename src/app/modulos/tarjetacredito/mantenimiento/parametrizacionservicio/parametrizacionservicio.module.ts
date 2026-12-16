import { GeneracionArchivoModule } from './../generacionarchivo/generacionarchivo.module';
import { NgModule } from '@angular/core';
import { SharedModule } from '../../../../util/shared/shared.module';

import { ParametrizacionServicioComponent } from './componentes/parametrizacionservicio.component';
import { ParametrizacionServicioRoutingModule } from './parametrizacionservicio.routing';
import { LovTarifarioComponent } from '../../lov/lovtarifario/componentes/lov.tarifario.component';


@NgModule({
  imports: [SharedModule, ParametrizacionServicioRoutingModule, LovTarifarioComponent, GeneracionArchivoModule],
  declarations: [ParametrizacionServicioComponent]
})
export class ParametrizacionServicioModule { }
