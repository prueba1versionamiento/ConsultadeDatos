import { NgModule } from "@angular/core";
import { SharedModule } from "../../../../util/shared/shared.module";
import { SolicitudServicioRoutingModule } from "./solicitudservicio.routing";
import { SolicitudServicioComponent } from "./componentes/solicitudservicio.component";
import { LovParametrizacionComponent } from "../../lov/lovparametrizacion/componentes/lov.parametrizacion.component";
import { LovCatalogoDetalleComponent } from "../../lov/lovcatalogodetalle/componentes/lov.catalogodetalle.component";
import { LovOperacionTarjetaComponent } from "../../lov/operacion/componentes/lov.operacionTarjeta.component";

@NgModule({
    imports: [
        SharedModule,
        SolicitudServicioRoutingModule,
        LovParametrizacionComponent,
        LovCatalogoDetalleComponent,
        LovOperacionTarjetaComponent
    ],
    declarations: [SolicitudServicioComponent],
})
export class SolicitudServicioModule { }
