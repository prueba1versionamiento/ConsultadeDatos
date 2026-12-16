import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { MayoresDepositantesAhorrosRoutingModule } from './mayoresDepositantesAhorros.routing';

import { MayoresDepositantesAhorrosComponent } from './componentes/mayoresDepositantesAhorros.component';
import { JasperModule } from '../../../../util/componentes/jasper/jasper.module';
import { SelectButtonModule } from 'primeng/selectbutton';

@NgModule({
  imports: [SharedModule, MayoresDepositantesAhorrosRoutingModule, JasperModule, SelectButtonModule],
  declarations: [MayoresDepositantesAhorrosComponent]
})
export class MayoresDepositantesAhorrosModule { }
