import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { LlenarIndicadoresRoutingModule } from './llenarIndicadores.routing';
import { LlenarIndicadoresComponent } from './componentes/llenarIndicadores.component';

@NgModule({
  imports: [SharedModule, LlenarIndicadoresRoutingModule ],
  declarations: [LlenarIndicadoresComponent]
})
export class LlenarIndicadoresModule { }
