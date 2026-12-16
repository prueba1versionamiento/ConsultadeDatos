import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { BpmDistribuirTareaRoutingModule } from '@cima/modulos/bpm/procesos/bpmdistribuirtarea/bpmDistribuirTarea.routing';
import { LovModulosComponent } from '@cima/modulos/generales/lov/modulos/componentes/lov.modulos.component';
import { LovProductoComponent } from '@cima/modulos/generales/lov/producto/componentes/lov.producto.component';
import { LovTipoProductoComponent } from '@cima/modulos/generales/lov/tipoproducto/componentes/lov.tipoProducto.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { LovCategoriaProdComponent } from '@cima/modulos/generales/lov/categoriaprod/componentes/lov.categoriaProd.component';
import { LovBpmDefTareaComponent } from '@cima/modulos/bpm/lov/bpmdeftarea/componentes/lov.bpmDefTarea.component';

import { BpmDistribuirTareaComponent } from './componentes/bpmDistribuirTarea.component';
import { LovBpmProcesosComponent } from '../../lov/bpmprocesos/componentes/lov.bpmProcesos.component';

@NgModule({
  imports: [SharedModule, BpmDistribuirTareaRoutingModule, LovBpmProcesosComponent, LovModulosComponent,
    LovProductoComponent, LovTipoProductoComponent, LovUsuariosComponent, LovCategoriaProdComponent, LovBpmDefTareaComponent],
  declarations: [BpmDistribuirTareaComponent]
})
export class BpmDistribuirTareaModule { }
