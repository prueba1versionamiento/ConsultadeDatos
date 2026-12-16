import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { FacturarRoutingModule } from './facturar.routing';

import { FacturarComponent } from './componentes/facturar.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { FacturaDetalleComponent } from './componentes/facturaDetalle.component';
import { LovProductosComponent } from '../../lov/productos/componentes/lov.productos.component';
import { LovFormaPagoComponent } from '../../lov/formapago/componentes/lov.formaPago.component';
import { FacturaFormaPagoComponent } from './componentes/formaPago.component';
import { LovClienteComponent } from '../../lov/cliente/componentes/lov.cliente.component';

@NgModule({
    imports: [SharedModule, FacturarRoutingModule, LovProductosComponent, LovPersonasComponent, LovFormaPagoComponent, LovClienteComponent],
    declarations: [FacturarComponent, FacturaDetalleComponent, FacturaFormaPagoComponent]
})
export class FacturarModule { }
