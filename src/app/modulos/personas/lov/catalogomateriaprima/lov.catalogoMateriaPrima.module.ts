import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { LovCatalogoMateriaPrimaRoutingModule } from './lov.catalogoMateriaPrima.routing';

import { LovCatalogoMateriaPrimaComponent } from './componentes/lov.catalogoMateriaPrima.component';

@NgModule({
    imports: [SharedModule, LovCatalogoMateriaPrimaRoutingModule],
    declarations: [LovCatalogoMateriaPrimaComponent],
    exports: [LovCatalogoMateriaPrimaComponent],
})
export class LovCatalogoMateriaPrimaModule { }

