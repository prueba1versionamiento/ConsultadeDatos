/**
 * Documento que contiene las propiedades basicas que posee todo documento alfresco
 */
export class DocumentoAws {

  /**
   * Nombre del documento
   */
  public nombre: string;

  /**
   * XPATH del documento
   */
  public xpaths3: string;

  /**
   * carchivo
   */
  public carchivo: string;

  /**
   * atributos adicionales del documento
   */
  public propiedades: any = {};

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
   * Extension del archivo
   */
  public fileextension: string;

  /**
 * Archivo del documento en formato `File`.
 */
  public archivofile: File

  constructor(nombre) {
    this.nombre = nombre;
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
