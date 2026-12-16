import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { LovServiciosEmpresaRoutingModule } from './servicio.routing';
import { LovServiciosEmpresaComponent } from './componentes/lov.servicio.component';


@NgModule({
  imports: [SharedModule, LovServiciosEmpresaRoutingModule],
  declarations: [LovServiciosEmpresaComponent],
  exports: [LovServiciosEmpresaComponent]
})
export class LovServiciosEmpresaModule { }
