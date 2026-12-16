import { NgModule } from '@angular/core';
import { EnteroDirective } from './entero.directive';
import { EnteroLeftDirective } from './enteroleft.directive';
import { EnteroNegativoDirective } from './enteronegativo.directive';
import { FechaEnteroPipe } from './fechaentero.pipe';
import { FocoDirective } from './foco.directive';

import { LetrasDirective } from './letras.directive';
import { MayusculasDirective } from './mayusculas.directive';
import { NumeroDirective } from './numero/numero.directive';
import { SeleccionarDirective } from './seleccionar.directive';

@NgModule({
  imports: [EnteroDirective, EnteroLeftDirective, EnteroNegativoDirective, FechaEnteroPipe, MayusculasDirective, FocoDirective, LetrasDirective, NumeroDirective, SeleccionarDirective],
  declarations: [],
  exports: [EnteroDirective, EnteroLeftDirective, EnteroNegativoDirective, FechaEnteroPipe, MayusculasDirective, FocoDirective, LetrasDirective, NumeroDirective, SeleccionarDirective]
})
export class CimaLibDirectivasModule { }
