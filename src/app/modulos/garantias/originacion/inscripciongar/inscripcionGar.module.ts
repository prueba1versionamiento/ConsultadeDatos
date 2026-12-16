import { NgModule } from '@angular/core';
import { SharedModule } from '../../../../util/shared/shared.module';
import { InscripcionGarRoutingModule } from './inscripcionGar.routing';

import { InscripcionGarComponent } from './componentes/inscripcionGar.component';
import { DatosGeneralesComponent } from './tabs/datosgenerales/componentes/_datosGenerales.component';
import { OperacionGarComponent } from './tabs/datosgenerales/componentes/_operacionGar.component';
import { CamposGarComponent } from './tabs/datosgenerales/componentes/_camposGar.component';
import { AvaluoComponent } from './tabs/avaluo/componentes/_avaluo.component';
import { InscripcionComponent } from './tabs/inscripcion/componentes/_inscripcion.component';

import { ProductoComponent } from '@cima/modulos/generales/producto/componentes/producto.component';
import { TipoProductoComponent } from '@cima/modulos/generales/tipoproducto/componentes/tipoProducto.component';

import { LovPersonasComponent } from '../../../personas/lov/personas/componentes/lov.personas.component';
import { LovOperacionGarComponent } from '../../lov/operacion/componentes/lov.operacionGar.component';
import { LovProvinciasComponent } from '../../../generales/lov/provincias/componentes/lov.provincias.component';
import { LovCantonesComponent } from '../../../generales/lov/cantones/componentes/lov.cantones.component';
import { LovParroquiasComponent } from '../../../generales/lov/parroquias/componentes/lov.parroquias.component';
import { LovCatalogosDetalleComponent } from '@cima/modulos/generales/lov/catalogosdetalle/componentes/lov.catalogosDetalle.component';
import { LovPaisesComponent } from '../../../generales/lov/paises/componentes/lov.paises.component';

@NgModule({
  imports: [SharedModule, InscripcionGarRoutingModule,
    ProductoComponent, TipoProductoComponent, LovPersonasComponent, LovOperacionGarComponent, LovProvinciasComponent,
    LovCantonesComponent, LovParroquiasComponent, LovCatalogosDetalleComponent, LovPaisesComponent],
  declarations: [InscripcionGarComponent, DatosGeneralesComponent, OperacionGarComponent, CamposGarComponent,
    AvaluoComponent, InscripcionComponent]
})
export class InscripcionGarModule { }
