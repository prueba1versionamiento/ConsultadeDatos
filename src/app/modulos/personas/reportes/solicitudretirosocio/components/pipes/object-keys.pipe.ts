import { Pipe, PipeTransform } from '@angular/core';
import { CimaUtil } from '@cima/libreria/util/componentes/cima-util.component';
@Pipe({
  name: 'objectKeys',
  standalone: true
})
export class ObjectKeysPipe implements PipeTransform {

  transform(value: any, key: string): unknown {
    const iskeys: boolean = key.includes('.');
    let nvalue!: any;
    if (iskeys) {
      let lkey: string[] = key.split('.');
      let keyPrincipal: string = lkey.shift();
      let valorKeyPrincipal: any = value[keyPrincipal];
      let valorFinal: any = valorKeyPrincipal;
      let cont: number = 0;
      while (cont < lkey.length) {
        const valKey = valorFinal[lkey[cont]];
        valorFinal = valKey;
        cont++;
      }
      nvalue = valorFinal;
    } else {
      const isFecha: boolean = key.includes('fsolicitud') || key.includes('faprobacion');
      if (isFecha) {
        nvalue = this.integerToFormatoFecha(value[key]);
      } else {
        nvalue = value[key];
      }
    }
    return nvalue;
  }

  integerToFormatoFecha(valor) {
    if (CimaUtil.estaVacio(valor)) {
      return null;
    }
    // ejemplo yyyyMMdd 20170131    31 de enero del 2017
    const anio = valor.toString().substring(0, 4);
    const mes = valor.toString().substring(4, 6);
    const dia = valor.toString().substring(6, 8);
    const fecha = dia + '-' + mes + '-' + anio;
    return fecha;
  }
}
