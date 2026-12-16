import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';

import { LovPersonasComponent } from '../../personas/lov/personas/componentes/lov.personas.component';
import { LovNacionalidadesComponent } from '../../generales/lov/nacionalidades/componentes/lov.nacionalidades.component';
import { LovActividadEconomicaComponent } from '../../personas/lov/actividadeconomica/componentes/lov.actividadEconomica.component';
import { LovPaisesComponent } from '../../generales/lov/paises/componentes/lov.paises.component';
import { LovProvinciasComponent } from '../../generales/lov/provincias/componentes/lov.provincias.component';
import { LovCantonesComponent } from '../../generales/lov/cantones/componentes/lov.cantones.component';
import { LovParroquiasComponent } from '../../generales/lov/parroquias/componentes/lov.parroquias.component';
import { LovCiudadesComponent } from '../../generales/lov/ciudades/componentes/lov.ciudades.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { PersonaRefComercialComponent } from '../creacionnaturales/submodulos/refcomercial/componentes/_personaRefComercial.component';
import { PersonaDireccionComponent } from '../creacionnaturales/submodulos/direccion/componentes/_personaDireccion.component';

import { PersonaComentarioComponent } from '../creacionnaturales/submodulos/comentario/componentes/_personaComentario.component';
import { LovSectorInstitucionalComponent } from '../lov/sectorinstitucional/componentes/lov.sectorInstitucional.component';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { FileUploadModule } from 'primeng/fileupload';
import { VerificarInformacionJuridicasComponent } from './componentes/verificarInformacionJuridicas.component';
import { VerificarInformacionJuridicasRoutingModule } from './verificarInformacionJuridicas.routing';
import { ScrollPanelModule } from 'primeng/scrollpanel';
import { PersonaEstadoFinancieroComponent } from '../creacionjuridicas/submodulo/estadoFinanciero/componentes/_personaEstadoFinanciero.component';
import { JuridicaEstadoResultadoComponent } from '../creacionjuridicas/submodulo/estadoFinanciero/estado_resultado/_juridicaEstadoResultado.component';
import { CuentaNivelComponent } from '../creacionjuridicas/submodulo/estadoFinanciero/cuentaNivel/cuenta-nivel.component';
import { PersonaJuridicaComponent } from '../creacionjuridicas/componentes/_personaJuridica.component';
import { PersonaDetalleComponent } from '../creacionjuridicas/componentes/_personaDetalle.component';
import { InformacionGeneralComponent } from '../creacionjuridicas/componentes/_informacionGeneral.component';


@NgModule({
  imports: [SharedModule, VerificarInformacionJuridicasRoutingModule, LovPersonasComponent, LovNacionalidadesComponent, LovActividadEconomicaComponent,
    LovPaisesComponent, LovProvinciasComponent, LovCantonesComponent, LovParroquiasComponent, LovCiudadesComponent,
    PersonaRefComercialComponent, PersonaDireccionComponent, LovUsuariosComponent, PersonaComentarioComponent, LovSectorInstitucionalComponent, JasperModule,
    FileUploadModule, PersonaEstadoFinancieroComponent, JuridicaEstadoResultadoComponent, CuentaNivelComponent, PersonaJuridicaComponent, PersonaDetalleComponent,
    InformacionGeneralComponent, ScrollPanelModule],
  declarations: [VerificarInformacionJuridicasComponent],
  exports: [VerificarInformacionJuridicasComponent]
})
export class VerificarInformacionJuridicasModule { }
