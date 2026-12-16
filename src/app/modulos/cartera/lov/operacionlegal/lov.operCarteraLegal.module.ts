import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { LovOperCarteraLegalRoutingModule } from '@cima/modulos/cartera/lov/operacionlegal/lov.operCarteraLegal.routing';
import { LovOperCarteraLegalComponent } from '@cima/modulos/cartera/lov/operacionlegal/componentes/lov.operCarteraLegal.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';



@NgModule({
  imports: [SharedModule, LovOperCarteraLegalRoutingModule, LovPersonasComponent],
  declarations: [LovOperCarteraLegalComponent],
  exports: [LovOperCarteraLegalComponent]
})
export class LovOperCarteraLegalModule { }

