import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { FormaPagoRoutingModule } from './formaPago.routing';

import { FormaPagoComponent } from './componentes/formaPago.component';
import { LovCuentasContablesComponent } from '@cima/modulos/contabilidad/lov/cuentascontables/componentes/lov.cuentasContables.component';

@NgModule({
    imports: [SharedModule, FormaPagoRoutingModule, LovCuentasContablesComponent],
    declarations: [FormaPagoComponent]
})
export class FormaPagoModule { }
