import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { VinculadosRoutingModule } from './vinculados.routing';
import { JasperModule } from '../../../../util/componentes/jasper/jasper.module';
import { VinculadosComponent } from './componentes/vinculados.component';

@NgModule({
  imports: [SharedModule, VinculadosRoutingModule, JasperModule],
  declarations: [VinculadosComponent]
})

export class VinculadosModule { }
