import * as CryptoJS from 'crypto-js';

export abstract class CimaUtil {

  static hashSHA256(dato: string): string {
    if (this.estaVacio(dato)) {
      return null;
    }
    const hashed: any = CryptoJS.SHA256(dato);
    const hashed_text = hashed.toString(CryptoJS.enc.Hex);
    return hashed_text;
  }


  /**Verifica que una variable con tipo de dato basico este vacio, si es un objeto verifica
   * que los atributos esten vacios
   */
  static estaVacio(obj: any, valattr = false): boolean {
    if (obj instanceof Function) {
      return false;
    }
    if (obj === undefined || obj === null || obj === '' || (typeof obj === 'object' && !(obj instanceof Date) && Object.keys(obj).length === 0) || obj.length <= 0) {
      return true;
    }
    let estavacio = true;
    if (valattr) {
      const l = this.obtenerListaFromObjeto(obj);
      for (let i = 0; i < l.length; i++) {
        const item = l[i];
        if (!this.estaVacio(item)) {
          estavacio = false;
          break;
        }
      }
    } else {
      estavacio = false;
    }
    return estavacio;
  }

  static obtenerListaFromObjeto(obj, sort = false, asObject = false, sortName = 'nombre') {
    let lista = Object.keys(obj).map(key => {
      let val = obj[key];
      if (asObject) {
        val = { k: key, v: obj[key] };
      }
      return val;
    });

    if (sort) {
      lista = Object.keys(obj).sort().map(key => {
        let val = obj[key];
        if (asObject) {
          val = { k: key, v: obj[key] };
        }
        return val;
      });
      if (!asObject) {
        lista = lista.sort((a, b) => (a[sortName] > b[sortName]) ? 1 : -1);
      }
    }
    return lista;
  }

  /**
   * Redondear decimales aplicando al norma INEN
   * @param numero Numero a redondear
   * @param numdecimales Numero de decimales a redondear
   */
  static redondearInen(numero: any, numdecimales: number = 2): number {
    let num = Number(numero);

    let split = num.toString().split('.');
    if (split.length != 2) {
      return num;
    }

    let partedecimalarray = split[1].split('');
    if (partedecimalarray.length <= numdecimales) {
      return num;
    }

    let aumentar = false;
    let primcifrael = Number(partedecimalarray[numdecimales]);
    let ultnumretenido = Number(partedecimalarray[numdecimales - 1]);

    if (primcifrael > 5) {
      aumentar = true;
    }
    else if (primcifrael == 5) {
      if (partedecimalarray.length == numdecimales + 1) {
        if (ultnumretenido % 2 != 0) {
          aumentar = true;
        }
      }
      else {
        aumentar = true;
      }
    }

    let decimales = partedecimalarray.join('').substring(0, numdecimales);
    let numfinal = Number(split[0] + '.' + decimales);
    if (aumentar) {
      let cantidadaumentar = Number('0.' + '1'.padStart(numdecimales, '0'));
      numfinal = numfinal + cantidadaumentar;
    }
    return Number(numfinal.toFixed(numdecimales));
  }

  /**
   * Redondear decimales aplicando el metodo tradicional
   * @param numero Numero a redondear
   * @param numdecimales Numero de decimales a redondear
   */
  static redondear(numero: any, numdecimales: number = 2): number {
    let num = Number(numero);

    let split = num.toString().split('.');
    if (split.length != 2) {
      return num;
    }

    let partedecimalarray = split[1].split('');
    if (partedecimalarray.length <= numdecimales) {
      return num;
    }

    let aumentar = false;
    let primcifrael = Number(partedecimalarray[numdecimales]);
    if (primcifrael >= 5) {
      aumentar = true;
    }

    let decimales = partedecimalarray.join('').substring(0, numdecimales);
    let numfinal = Number(split[0] + '.' + decimales);
    if (aumentar) {
      let cantidadaumentar = Number('0.' + '1'.padStart(numdecimales, '0'));
      numfinal = numfinal + cantidadaumentar;
    }
    return Number(numfinal.toFixed(numdecimales));
  }

  obtienePropiedadObjeto(o, s) {
    s = s.replace(/\[(\w+)\]/g, '.$1');
    s = s.replace(/^\./, '');
    const a = s.split('.');
    for (let i = 0, n = a.length; i < n; ++i) {
      const k = a[i];
      if (k in o) { o = o[k]; } else { return; }
    }
    return o;
  }
}
