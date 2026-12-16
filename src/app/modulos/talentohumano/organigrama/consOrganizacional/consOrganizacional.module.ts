import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { ConsOrganizacionalRoutingModule } from './consOrganizacional.routing';

import { ConsOrganizacional } from './componentes/consOrganizacional.component';
import { AccionesArbolComponent } from '@cima/util/componentes/accionesarbol/componentes/accionesArbol.component';

import { TreeTableModule } from 'primeng/treetable';
import { SelectButtonModule } from 'primeng/selectbutton';
import { OrganizationChartModule } from 'primeng/organizationchart';
import { CargoOrganizacionalModule } from '../cargoOrganizacional/cargoOrganizacional.module';

@NgModule({
  imports: [SharedModule, ConsOrganizacionalRoutingModule, AccionesArbolComponent, TreeTableModule, SelectButtonModule, OrganizationChartModule,
    CargoOrganizacionalModule
  ],
  declarations: [ConsOrganizacional],
  exports: [ConsOrganizacional]
})
export class ConsOrganizacionalModule { }
