import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { CategoriasRoutingModule } from './categorias.routing';

import { LovTransaccionesComponent } from '@cima/modulos/generales/lov/transacciones/componentes/lov.transacciones.component';
import { AccionesArbolComponent } from '@cima/util/componentes/accionesarbol/componentes/accionesArbol.component';

import { CategoriasComponent } from './componentes/categorias.component';
import { TreeTableModule } from 'primeng/treetable';

@NgModule({
    imports: [SharedModule, CategoriasRoutingModule, AccionesArbolComponent, TreeTableModule, LovTransaccionesComponent],
    declarations: [CategoriasComponent]
})
export class CategoriasModule { }
