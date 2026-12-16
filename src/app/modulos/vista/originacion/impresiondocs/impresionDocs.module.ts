import { PersonasRelacionComponent } from './submodulos/personasRelacion/componentes/_personasRelacion.component';
import { FirmantesModule } from './submodulos/firmantes/_firmantes.module';
import { AcumulacionComponent } from './../requisitos/submodulos/acumulacion/componentes/_acumulacion.component';

import { NgModule } from '@angular/core';
import { SharedModule } from '../../../../util/shared/shared.module';
import { ImpresionDocsRoutingModule } from './impresionDocs.routing';

import { LovPersonasComponent } from '../../../personas/lov/personas/componentes/lov.personas.component';

import { CondicionGiroComponent } from '../../originacion/ingreso/submodulos/condicionesgiro/componentes/_condicionesGiro.component';
import { JasperModule } from '../../../../util/componentes/jasper/jasper.module';

import { SolicitudComponent } from './submodulos/_solicitud.component';
import { CabeceraComponent } from './componentes/cabecera.component';
import { DocsTramitesModule } from '@cima/modulos/documentos/util/docstramites/docsTramites.module';
import { SolicitudDatosComponent } from '../ingreso/submodulos/solicituddatos/componentes/_solicitudDatos.component';
import { TramiteDatosComponent } from '@cima/modulos/bpm/util/tramitedatos/componentes/tramiteDatos.component';

@NgModule({
  imports: [SharedModule, ImpresionDocsRoutingModule, LovPersonasComponent, TramiteDatosComponent, FirmantesModule, CondicionGiroComponent, JasperModule, AcumulacionComponent, DocsTramitesModule, SolicitudDatosComponent],
  declarations: [CabeceraComponent, SolicitudComponent, PersonasRelacionComponent]
})
export class ImpresionDocsModule { }
