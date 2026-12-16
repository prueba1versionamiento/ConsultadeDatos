import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { ConsultaAnexoFacturasRoutingModule } from './consultaAnexoFacturas.routing';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

import { ConsultaAnexoFacturasComponent } from './componentes/consultaAnexoFacturas.component';


@NgModule({
    imports: [SharedModule, ConsultaAnexoFacturasRoutingModule, JasperModule],
    declarations: [ConsultaAnexoFacturasComponent]
})
export class consultaAnexoFacturasModule { }