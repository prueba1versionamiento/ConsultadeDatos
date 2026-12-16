import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'ofuscarTarjeta',
    standalone: false
})
export class OfuscarTarjetaPipe implements PipeTransform {

  // 4-8 => posicion inicial - posicion final
  transform(value: string, arg: string): any {
    if (arg === undefined || arg === null) return value;
    if (!arg.includes("-")) return value;
    let valorOfuscado: string = '';

    let parametro = arg.split("-");
    let posicionInicioOfuscacion = parseInt(parametro[0]);
    let posicionFinalOfuscacion = parseInt(parametro[1]);

    if (posicionInicioOfuscacion >= value.length || posicionFinalOfuscacion >= value.length) return value;



    for (let i = 0; i < value.length; i++) {
      const caracter = value.charAt(i);
      if (i >= posicionInicioOfuscacion && i <= posicionFinalOfuscacion) {
        valorOfuscado = valorOfuscado + "X";
      } else {
        valorOfuscado = valorOfuscado + caracter;
      }
    }


    return valorOfuscado;
  }


}
