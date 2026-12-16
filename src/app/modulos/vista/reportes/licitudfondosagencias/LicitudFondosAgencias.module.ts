import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../util/componentes/jasper/jasper.module';
import { LovPersonasComponent } from '../../../personas/lov/personas/componentes/lov.personas.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { LicitudFondosAgenciasComponent } from './componentes/LicitudFondosAgencias.component';
import { LicitudFondosAgenciasRoutingModule } from './LicitudFondosAgencias.routing';


@NgModule({
    imports: [SharedModule, LicitudFondosAgenciasRoutingModule, LovPersonasComponent, JasperModule, LovUsuariosComponent],
    declarations: [LicitudFondosAgenciasComponent]
})
export class LicitudFondosAgenciasModule { }
