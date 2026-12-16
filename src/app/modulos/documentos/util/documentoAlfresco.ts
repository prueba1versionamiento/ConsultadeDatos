/**
 * Documento que contiene las propiedades basicas que posee todo documento alfresco
 */
export class DocumentoAlfresco {
  /**
   * Identificador del documento en el gestor documental
   */
  public id: string;

  /**
   * Nombre del documento
   */
  public nombre: string;

  /**
   * usuario modifica
   */
  public modificadoPor: string;

  /**
   * url de acceso a descarga directa desde el gestor documental
   */
  public accesoDescarga: string;

  /**
   * XPATH de la carpeta padre del documento
   */
  public xPathLocationPadre: string;

  /**
   * XPATH del documento
   */
  public xPathLocation: string;

  /**
   * carchivo
   */
  public carchivo: string;

  /**
   * tipo de documento: cm:content, cm:folder
   */
  public tipo: string;

  /**
   * atributos adicionales del documento
   */
  public propiedades: any = {};

  /**
   * Atributos del documento a modificar en el gestor documental
   */
  public propiedadesToSet: any = {};

  /**
   * Campos adicionales de ayuda
   */
  public mcampos: any = {};

  /**
   * Archivo en BASE64
   */
  public archivobytes: string;

  /**
   * Indica si se va a enviar al gestor para ingreso/actualizacion
   */
  public actualizadatos: boolean;

  /**
   * Indica si es un nuevo documento a ser agregado algestor documental
   */
  public esnuevo: boolean;

  /**
   * Codigo de documento en cima.
   */
  public cdocumento: number;

  /**
   * Codigo de csecuenciaparam.
   */
  public csecuenciaparam: number;

  /**
   * Id del flujo relacionado, puede ser un numero de solcitud de prestamos, un codigo de persona.
   */
  public idrelacionado: string;

  constructor(nombre, modificadoPor) {
    this.nombre = nombre;
    this.modificadoPor = modificadoPor;
    this.tipo = 'cm:content';
  }

  /**
   * M&eacute;todo para agregar una propiedad al documento que se va a subir
   * @param tipodato Tipo de dato: string, number, date
   */
  public setPropiedadCampo(nombre: string, valor: any, tipodato: string) {
    const item = { 'value': valor, 'type': tipodato };
    this.propiedadesToSet[nombre] = item;
  }

  public getPropiedadCampo(nombre: string, isNumber = false) {
    // const item = { 'value': valor, 'type': tipodato };
    let itemFind = null;
    for (const key in this.propiedadesToSet) {
      if (this.propiedadesToSet.hasOwnProperty(key)) {
        const item = this.propiedadesToSet[key];
        if (key === nombre) {
          itemFind = item;
          break;
        }
      }
    }
    if (itemFind == null) {
      let valor = this.propiedades[nombre];
      if (isNumber) {
        valor = Number(valor);
      }
      itemFind = { value: valor, type: null };
    }
    return itemFind;
  }

  public addCampo(key: string, value: any) {
    if (this.mcampos == null) {
      this.mcampos = {};
    }
    this.mcampos[key] = value;
  }

  public getCampo(key: string): any {
    if (this.mcampos == null) {
      return null;
    }
    return this.mcampos[key];
  }


  public obtenerPropiedadesLista() {
    let lista = Object.keys(this.propiedades).map(key => {
      let val = this.propiedades[key];
      val = { k: key, v: this.propiedades[key] };
      return val;
    });
    return lista;
  }
}
