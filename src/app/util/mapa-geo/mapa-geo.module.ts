import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlMapaComponent } from './components/ol-mapa/ol-mapa.component';



@NgModule({
  declarations: [
    OlMapaComponent
  ],
  imports: [
    CommonModule
  ],
  exports: [
    OlMapaComponent
  ]
})
export class MapaGeoModule { }