import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { FacetecAvalBuroComponent } from './componentes/facetecAvalBuro.component';
import { FaceTecAvalBuroRoutingModule } from './facetecAvalBuro.routing';
import { AccordionModule } from 'primeng/accordion';
import { ScrollPanelModule } from 'primeng/scrollpanel';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';

@NgModule({
  imports: [SharedModule, FaceTecAvalBuroRoutingModule, LovPersonasComponent, AccordionModule, ScrollPanelModule, JasperModule],
  declarations: [FacetecAvalBuroComponent]
})
export class FaceTecAvalBuroModule { }
