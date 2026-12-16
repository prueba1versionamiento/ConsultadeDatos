import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { ContratoVistaProgramadoRoutingModule } from './contratoVistaProgramado.routing';
import { JasperModule } from '../../../../util/componentes/jasper/jasper.module';
import { LovPersonasComponent } from '../../../personas/lov/personas/componentes/lov.personas.component';
import { ContratoVistaProgramadoComponent } from './componentes/contratoVistaProgramado.component';

@NgModule({
    imports: [SharedModule, ContratoVistaProgramadoRoutingModule, LovPersonasComponent, JasperModule],
    declarations: [ContratoVistaProgramadoComponent]
})
export class ContratoVistaProgramadoModule { }
