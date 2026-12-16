import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { LovImpuestosGirosRoutingModule } from './impuestos.routing';
import { LovImpuestosGirosComponent } from './componentes/lov.impuestos.component';



@NgModule({
  imports: [SharedModule, LovImpuestosGirosRoutingModule],
  declarations: [LovImpuestosGirosComponent],
  exports: [LovImpuestosGirosComponent]
})
export class LovImpuestosGirosModule { }
