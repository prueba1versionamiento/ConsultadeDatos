import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { ImpuestosRoutingModule } from './_impuestos.routing';
import { ImpuestoDetalleComponent } from './componentes/_impuestoDetalle.component';
import { ImpuestoConsolidadoComponent } from './componentes/_impuestoConsolidado.component';

@NgModule({
    imports: [SharedModule, ImpuestosRoutingModule],
    declarations: [ImpuestoDetalleComponent, ImpuestoConsolidadoComponent],
    exports: [ImpuestoDetalleComponent, ImpuestoConsolidadoComponent]
})
export class ImpuestosCompraModule { }
