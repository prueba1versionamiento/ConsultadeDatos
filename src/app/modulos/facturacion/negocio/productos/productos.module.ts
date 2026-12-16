import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { ProductosRoutingModule } from './productos.routing';

import { ProductosComponent } from './componentes/productos.component';
import { LovCuentasContablesComponent } from '@cima/modulos/contabilidad/lov/cuentascontables/componentes/lov.cuentasContables.component';
import { LovCategoriasComponent } from '../../lov/categorias/componentes/lov.categorias.component';
import { LovImpuestoComponent } from '@cima/modulos/generales/lov/impuesto/componentes/lov.impuesto.component';

@NgModule({
    imports: [SharedModule, ProductosRoutingModule, LovCuentasContablesComponent, LovCategoriasComponent, LovImpuestoComponent],
    declarations: [ProductosComponent]
})
export class ProductosModule { }
