import { NgModule } from '@angular/core';
import { SharedModule } from '../../../util/shared/shared.module';

import { ConsultaEjecucionLoteRoutingModule } from './consultaEjecucionLote.routing';
import { LovPersonasComponent } from '../../personas/lov/personas/componentes/lov.personas.component';
import { ConsultaEjecucionLoteComponent } from './componentes/consultaEjecucionLote.component';
import { LoteResultadoGeneralModule } from './submodulos/loteresultadogeneral/_loteResultadoGeneral.module';
import { LoteResultadoIndividualModule } from './submodulos/loteresultadoindividual/_loteResultadoIndividual.module';
import { LoteResultadoAgrupadoModule } from './submodulos/loteresultadoagrupado/_loteResultadoAgrupado.module';

@NgModule({
  imports: [SharedModule, ConsultaEjecucionLoteRoutingModule, LovPersonasComponent, LoteResultadoGeneralModule, LoteResultadoAgrupadoModule,
    LoteResultadoIndividualModule],
  declarations: [ConsultaEjecucionLoteComponent]
})
export class ConsultaEjecucionLoteModule { }
