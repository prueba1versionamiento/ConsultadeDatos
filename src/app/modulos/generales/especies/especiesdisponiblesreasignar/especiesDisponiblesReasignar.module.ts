import { EspeciesDisponiblesReasignarRoutingModule } from './especiesDisponiblesReasignar.routing';
import { EspeciesDisponiblesReasignarComponent } from './componentes/especiesDisponiblesReasignar.component';
import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { LovProductoComponent } from '../../../generales/lov/producto/componentes/lov.producto.component';
import { LovTipoProductoComponent } from '../../../generales/lov/tipoproducto/componentes/lov.tipoProducto.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { LovModulosComponent } from '../../lov/modulos/componentes/lov.modulos.component';

@NgModule({
    imports: [SharedModule, EspeciesDisponiblesReasignarRoutingModule, LovProductoComponent, LovTipoProductoComponent, LovUsuariosComponent, LovModulosComponent],
    declarations: [EspeciesDisponiblesReasignarComponent]
})
export class EspeciesDisponiblesReasignarModule { }
