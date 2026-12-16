import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { ReportePlantillaRoutingModule } from './reportePlantilla.routing';
import { ReportePlantillaComponent } from './componentes/reportePlantilla.component';
import { EditorModule } from 'primeng/editor';
import { LovModulosComponent } from '@cima/modulos/generales/lov/modulos/componentes/lov.modulos.component';

@NgModule({
  imports: [SharedModule, ReportePlantillaRoutingModule, EditorModule, LovModulosComponent],
  declarations: [ReportePlantillaComponent]
})
export class ReportePlantillaModule { }
