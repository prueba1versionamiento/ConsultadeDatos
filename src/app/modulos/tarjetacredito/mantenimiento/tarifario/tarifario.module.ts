import { NgModule } from '@angular/core';
import { SharedModule } from '../../../../util/shared/shared.module';
import { TarifarioRoutingModule } from './tarifario.routing';
import { TarifarioComponent } from './componentes/tarifario.component';
import { LovCatalogoDetalleComponent } from '../../lov/lovcatalogodetalle/componentes/lov.catalogodetalle.component';
import { InputNumberModule } from 'primeng/inputnumber';

@NgModule({
  imports: [SharedModule, TarifarioRoutingModule, LovCatalogoDetalleComponent, InputNumberModule],
  declarations: [
    TarifarioComponent
  ]
})
export class TarifarioModule { }