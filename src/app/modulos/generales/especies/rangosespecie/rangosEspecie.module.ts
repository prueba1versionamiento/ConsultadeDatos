import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { RangosEspecieRoutingModule } from './rangosEspecie.routing';

import { RangosEspecieComponent } from './componentes/rangosEspecie.component';
import { LovProductoComponent } from '../../../generales/lov/producto/componentes/lov.producto.component';
import { LovTipoProductoComponent } from '../../../generales/lov/tipoproducto/componentes/lov.tipoProducto.component';
import { LovModulosComponent } from '../../lov/modulos/componentes/lov.modulos.component';


@NgModule({
    imports: [SharedModule, RangosEspecieRoutingModule, LovProductoComponent, LovTipoProductoComponent, LovModulosComponent],
    declarations: [RangosEspecieComponent]
})
export class RangosEspecieModule { }
