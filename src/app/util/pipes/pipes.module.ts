import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OfuscarTarjetaPipe } from './ofuscar-tarjeta.pipe';



@NgModule({
  declarations: [OfuscarTarjetaPipe],
  exports: [OfuscarTarjetaPipe],
  imports: [
    CommonModule
  ]
})
export class PipesModule { }
