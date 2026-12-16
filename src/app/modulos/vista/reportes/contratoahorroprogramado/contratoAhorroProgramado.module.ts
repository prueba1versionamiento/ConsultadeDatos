import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { ContratoAhorroProgramadoRoutingModule } from './contratoAhorroProgramado.routing';
import { JasperModule } from '../../../../util/componentes/jasper/jasper.module';
import { LovPersonasComponent } from '../../../personas/lov/personas/componentes/lov.personas.component';
import { ContratoAhorroProgramadoComponent } from './componentes/contratoAhorroProgramado.component';

@NgModule({
  imports: [SharedModule, ContratoAhorroProgramadoRoutingModule, LovPersonasComponent, JasperModule],
  declarations: [ContratoAhorroProgramadoComponent]
})
export class ContratoAhorroProgramadoModule { }