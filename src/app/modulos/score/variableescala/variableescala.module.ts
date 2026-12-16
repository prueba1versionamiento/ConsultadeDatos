import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { VariableEscalaRoutingModule } from './variableescala.routing';
import { CardModule } from 'primeng/card';
import { AccordionModule } from 'primeng/accordion';
import { VariableEscalaComponent } from './componentes/variableescala.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';


@NgModule({
  imports: [SharedModule, VariableEscalaRoutingModule, CardModule, AccordionModule, LovPersonasComponent],
  declarations: [VariableEscalaComponent]
})
export class VariableEscalaModule { }
