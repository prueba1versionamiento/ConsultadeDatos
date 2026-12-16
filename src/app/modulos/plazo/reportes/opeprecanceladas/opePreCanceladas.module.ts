import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { OpePreCanceladasRoutingModule } from './opePreCanceladas.routing';
import { JasperModule } from '../../../../util/componentes/jasper/jasper.module';
import { LovPersonasComponent } from '../../../personas/lov/personas/componentes/lov.personas.component';

import { OpePreCanceladasComponent } from './componentes/opePreCanceladas.component';


@NgModule({
  imports: [SharedModule, OpePreCanceladasRoutingModule, LovPersonasComponent, JasperModule],
  declarations: [OpePreCanceladasComponent]
})
export class OpePreCanceladasModule { }
