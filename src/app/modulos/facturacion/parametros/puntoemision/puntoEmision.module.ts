import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { PuntoEmisionComponent } from './componentes/puntoEmision.component';
import { PuntoEmisionRoutingModule } from './puntoEmision.routing';
import { LovCatalogosDetalleComponent } from '@cima/modulos/generales/lov/catalogosdetalle/componentes/lov.catalogosDetalle.component';



@NgModule({
    imports: [SharedModule, PuntoEmisionRoutingModule, LovCatalogosDetalleComponent],
    declarations: [PuntoEmisionComponent]
})
export class PuntoEmisionModule { }
