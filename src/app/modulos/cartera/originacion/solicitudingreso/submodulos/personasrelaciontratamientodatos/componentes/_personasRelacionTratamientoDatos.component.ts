import { Component, OnInit, AfterViewInit, ViewChild, SimpleChanges, Input, Output, EventEmitter, ViewChildren, QueryList } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { DocsTramitesComponent } from '@cima/modulos/documentos/util/docstramites/componentes/docsTramites.component';
import { SharedModule } from '../../../../../../../util/shared/shared.module';
import { TratamientoDatosComponent } from '@cima/modulos/personas/tratamientodatos/componentes/tratamientoDatos.component';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { DocsTramitesModule } from '@cima/modulos/documentos/util/docstramites/docsTramites.module';


@Component({
  selector: 'app-personas-relacion-tratamiento-datos',
  templateUrl: '_personasRelacionTratamientoDatos.html',
  standalone: true,
  imports: [SharedModule, TratamientoDatosComponent, JasperModule, DocsTramitesModule],
})
export class PersonasRelacionTratamientoDatosComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('firmtratdatos', { static: false })
  public firmtratdatos: JasperComponent;

  @ViewChildren(DocsTramitesComponent)
  tratamientoDatosComponente: QueryList<DocsTramitesComponent>;

  @Input() lregistroaux: any;

  public cdocumentotareaCDP: number = 14; //Consentimiento datos personales
  public ctareaCDP = 0;

  public lregistroPersonasTratamientoDatos: any;

  public consultaTratamientoDatos: boolean = false;

  public lpersonasTratamientoDatos: any[] = [];

  public mostrarDialogoTratamDatos = false;

  public cpersonaAux: any;

  public listadecpersona: any[] = [];

  private crelaciongarante: number = 2;  //garante

  public lcpersonasconyugues: any[] = [];

  public tituloTratamientoD = "";

  public comentarioExtra = "";

  public digitalizarDocumentos: boolean = false;
  public cargacomponente: boolean = false;

  @Output()
  actualizarExterno = new EventEmitter<string>();

  public debeConsultarVinculacionFamiliar: boolean = false;

  datosTratamientoDatos: any = {
    cpersona: '',
    nombre: '',
    identificacion: '',
    ccompania: ''
  };

  //PARAMETRO QUE INDICA EL PORCENTAJE DE COMPRESION DEL PDF
  porcentajeCompresion: string = null;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TperPersonaDetalle', 'PERSONADETALLE', false);
  }

  ngOnInit() {
    // super.init(this.formFiltros);
    this.componentehijo = this;
    super.init();
  }

  ngAfterViewInit() {
    this.consultarCatalogos();
  }

  crearNuevo() {
  }

  actualizar() {
    super.actualizar();
  }

  eliminar() {
    super.eliminar();
  }

  cancelar() {
    super.cancelar();
  }

  public selectRegistro(registro: any) {
  }

  // Inicia CONSULTA *********************
  consultar() {
    if (this.consultaTratamientoDatos) {
      this.crearDtoConsultaPersonaDetalle();
      super.consultar();
    }
  }

  public consultarAnterior() {
    if (!this.validaFiltrosRequeridos()) {
      return;
    }
    super.consultarAnterior();
  }

  public consultarSiguiente() {
    if (!this.validaFiltrosRequeridos()) {
      return;
    }
    super.consultarSiguiente();
  }


  /**
   * INICIO DTO PARA PERSONA DETALLE
   */

  /**
   * Consulta a la tabla TperPersonaDetalle
   * Obtiene el campo esconsentimientobiometria para verificar si la persona a realizado el tratamiento de datos
   */
  public crearDtoConsultaPersonaDetalle() {
    this.fijarFiltrosConsultaPersonaDetalle();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cpersona', null, this.mfiltrosesp);
    consulta.addSubquery('TperTratamientoDatos', 'esconsentimientobiometria', 'esconsentimientobiometria', 'i.pk.cpersona = t.pk.cpersona');
    this.addConsultaPorAlias('PERSONADETALLE', consulta);
  }

  /**
   * Para la consulta en la tabla tperpersonadetalle se busca por una lista de cpersona y ccompania
   */
  public fijarFiltrosConsultaPersonaDetalle() {
    this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    const cpersonasString = this.listadecpersona.join(", ");
    this.mfiltrosesp.pk_cpersona = `IN (${cpersonasString})`;
  }
  /**
   * FIN DTO PARA PERSONA DETALLE
   */
  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
  }

  /**
   * INICIO DTO PARA VINCULACION FAMILIAR
   */

  /**
   * Consulta a la tabla TperVinculacionFamiliar
   * Obtiene el campo esconsentimientobiometria para verificar si el conyugue realizo el tratamiento de datos
   * Obtiene el campo separacionbienes de esta manera se podra validar si su conyugue debe hacer o no el tratamiento de datos
   */
  public crearDtoConsultaVinculacionFamiliar() {
    this.fijarFiltrosConsultaVinculacionFamiliar();
    const conPersonaTratamientoDatos = super.crearConsulta('TperVinculacionFamiliar', 'Y', 't.pk.cpersona', null, this.mfiltrosesp);
    conPersonaTratamientoDatos.addSubquery('TperTratamientoDatos', 'esconsentimientobiometria', 'esconsentimientobiometria', 'i.pk.cpersona = t.pk.cpersonavinculada');
    conPersonaTratamientoDatos.addSubquery('TperNatural', 'separacionbienes', 'separacionbienes', 'i.pk.cpersona = t.pk.cpersona');
    this.addConsultaPorAlias("VINCULADOS", conPersonaTratamientoDatos);
  }

  /**
   * Para la consulta en la tabla TperVinculacionFamiliar se busca por una lista de cpersona, ccompania y ctipovinculacion donde
   *  5: es conyuge
   * 22: union libre
   * La lista lregistroPersonasTratamientoDatos se obtiene del componente _personaRelacion
   * El cpersonasArray contiene las cpersonas del garante y su conyugue
   */
  public fijarFiltrosConsultaVinculacionFamiliar() {
    this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    const cpersonasArray = this.lregistroPersonasTratamientoDatos
      .filter(registro => registro.crelacion === this.crelaciongarante)
      .map(registro => registro.pk.cpersona);

    if (this.estaVacio(cpersonasArray)) {
      this.debeConsultarVinculacionFamiliar = false;
    } else {
      this.debeConsultarVinculacionFamiliar = true;
    }
    const cpersonasString = cpersonasArray.join(", ");
    this.mfiltrosesp.pk_cpersona = `IN (${cpersonasString})`;
    this.mfiltrosesp.ctipovinculacion = `IN (5, 22)`;
  }

  /**
   * FIN DTO PARA VINCULACION FAMILIAR
   */

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    if (resp.cod == 'OK' && "PERSONADETALLE" in resp && this.consultaTratamientoDatos == true) {
      this.consultaTratamientoDatos = false;
      // Filtrar la lista para obtener solo aquellos elementos que tengan esconsentimientobiometria un valor ya sea true o false
      this.lpersonasTratamientoDatos = resp.PERSONADETALLE.filter(persona => this.estaVacio(persona.mdatos.esconsentimientobiometria));
      // this.lpersonasTratamientoDatos= resp.PERSONADETALLE.filter(persona => !persona.mdatos.esconsentimientobiometria);
      this.encerarConsulta();
      this.verificarImpresion();
      this.cargacomponente = true;
    }

    if (resp.cod == 'OK' && "VINCULADOS" in resp && this.consultaTratamientoDatos == true) {
      this.verificarVinculacionFamiliar(resp);
    }
  }
  // Fin CONSULTA *********************

  grabar(): void {
  }

  public crearDtoMantenimiento() {
  }

  public postCommit(resp: any, dtoext = null) {
    // super.postCommitEntityBean(resp, dtoext);
  }

  /**
 * Detecta los cambios en la lista de registros que se envia desde _personaRelacion.component.ts.
 */
  ngOnChanges(changes: SimpleChanges) {
    if (changes.lregistroaux && changes.lregistroaux.currentValue) {
      this.cargacomponente = false;
      this.consultarTratamientoDatos(changes.lregistroaux.currentValue);
    }
  }

  /**
   * Metodo para filtrar la lista lregistroPersonasTratamientoDatos
   * @param registroAuxiliar
   */
  consultarTratamientoDatos(registroAuxiliar: any) {
    this.lregistroPersonasTratamientoDatos = [];
    if (registroAuxiliar.listaPersonaRelacion.length > 0) {
      this.consultaTratamientoDatos = true;
      //Se crea un map para sobreescribir el objeto y garantizar que no haya cpersonas duplicadas
      //Itera la lista y lo agrega al mapa unicocpersona, usando su campo pk.cpersona como clave para
      // asegurar que sólo haya un registro para cada valor unico de cpersona.
      const unicocpersona = new Map();
      registroAuxiliar.listaPersonaRelacion.forEach(personarelacion => {
        unicocpersona.set(personarelacion.pk.cpersona, personarelacion);
      });
      this.lregistroPersonasTratamientoDatos = [...unicocpersona.values()];
      this.crearDtoConsultaVinculacionFamiliar();
      if (this.debeConsultarVinculacionFamiliar === true) {
        super.consultar();
      } else {
        this.verificarVinculacionFamiliar();
      }
    } else {
      this.lpersonasTratamientoDatos = [];
      this.consultaTratamientoDatos = false;
    }
  }

  verificarVinculacionFamiliar(resp?: any) {
    let cpersonasVinculadasArray = null;
    let cpersonasArray = null;
    this.lcpersonasconyugues = [];
    // Lista de cpersonas actual
    cpersonasArray = this.lregistroPersonasTratamientoDatos.map(registro => registro.pk.cpersona);
    // Extrae la cpersonavinculada de la lista resp.VINCULADOS si cumple con el filter

    if (!this.estaVacio(resp)) {
      cpersonasVinculadasArray = resp.VINCULADOS.filter(vinculado => vinculado.mdatos.separacionbienes !== true && this.estaVacio(vinculado.mdatos.esconsentimientobiometria))
        .map(vinculado => vinculado.pk.cpersonavinculada);
      this.lcpersonasconyugues = cpersonasVinculadasArray || [];
    }
    // Combinar ambas listas para realizar la consulta en la tabla tperpersonadetalle
    this.listadecpersona = [...cpersonasArray, ...(cpersonasVinculadasArray || [])];
    delete this.mfiltrosesp.pk_cpersona;
    delete this.mfiltrosesp.ctipovinculacion;
    this.encerarConsulta();
    this.consultar();
  }



  /**
   * Muestra el componente tratamiento de datos en un dialog
   * Se envia  datosTratamientoDatos con los datos necesarios que consume el componente tratamiento de datos
   * @param reg
   */
  public mostrarDialogoPDatos(reg: any) {
    this.mostrarComentariosTD(reg);
    this.registro = reg;
    this.datosTratamientoDatos = {
      cpersona: reg.pk.cpersona,
      nombre: reg.nombre,
      identificacion: reg.identificacion,
      ccompania: reg.pk.ccompania
    }
    this.cpersonaAux = reg.cpersona;
    this.mostrarDialogoTratamDatos = true;
  }

  public resultadoTratamientoDatos(resultado: any): void {
    if (resultado.respuesta) {
      this.registro.mdatos.esconsentimientobiometria = true;
      this.verificarImpresion();
    }
  }

  /**
 * Verifica si el usuario ha realizado el tratamiento de datos
 * @returns identificacion si no lo ha realizado
 */
  public validarListaTratamientoDatos(): string {
    const registro = this.lpersonasTratamientoDatos.find(r => this.estaVacio(r.mdatos.esconsentimientobiometria));
    if (registro) {
      return registro.identificacion;
    }
    return "";
  }


  descargarReporteTratamientoDeDatos(reg: any) {
    this.firmtratdatos.nombreReporteJasper = '3/consentimiento_proteccion_datospersonales.jasper';
    this.firmtratdatos.nombreArchivo = 'CONSENTIMIENTO_PROTECCION_DATOS_PERSONALES_' + reg.pk.cpersona;
    this.firmtratdatos.parametros.cpersona = reg.pk.cpersona + '|long';
    this.firmtratdatos.parametros.ccompania = reg.pk.ccompania;
    this.firmtratdatos.generaReporteCore();
  }

  /**
   * Metodo para habilitar o desabilitar la parte de los reportes de impresion de documento en el componente padre
   */
  verificarImpresion() {
    let resultado = this.validarListaTratamientoDatos();
    if (resultado != "") {
      this.actualizarExterno.emit('FAIL');
    } else {
      this.actualizarExterno.emit('OK');
    }
  }

  /**
   * Metodo para agregar informacion adicional en el dialogo de tratamiento de datos
   * dependiendo si el garante/codeudor o conyuge
   * @param reg
   */
  mostrarComentariosTD(reg: any) {
    // Restablecemos los valores por defecto
    this.tituloTratamientoD = "";
    this.comentarioExtra = "";

    // Condición 1: Verificar si reg.pk.cpersona está en this.lregistroPersonasTratamientoDatos
    if (this.lregistroPersonasTratamientoDatos.some(persona => persona.pk.cpersona === reg.pk.cpersona)) {
      this.tituloTratamientoD = "TRATAMIENTO DE DATOS DEL " + this.lregistroPersonasTratamientoDatos.find(persona => persona.pk.cpersona === reg.pk.cpersona).mdatos.nrelacion;
    }
    // Condición 2: Si no se cumplió la primera condición, verificar si reg.pk.cpersona está en this.lcpersonasconyugues
    else if (this.lcpersonasconyugues.some(conyuge => conyuge === reg.pk.cpersona)) {
      this.tituloTratamientoD = "TRATAMIENTO DE DATOS DEL CONYUGE DEL GARANTE";
      this.comentarioExtra = 'Si está casado sin separación de bienes o en unión libre se debe realizar la solicitud de protección de datos de su conyuge.';
    }
  }

  descargarNuevoReporteTratamientoDeDatos(reg: any) {

    this.tratamientoDatosComponente.forEach((itemComponent) => {
      if (reg.pk.cpersona != itemComponent.cpersona) return;

      itemComponent.cpersona = reg.pk.cpersona;
      itemComponent.mcampos.idrelacionado = String(reg.pk.cpersona);

      itemComponent.mcampos.nombreReporteJasper = '3/consentimiento_proteccion_datospersonales.jasper';
      itemComponent.mcampos.nombreArchivo = 'CONSENTIMIENTO_PROTECCION_DATOS_PERSONALES_' + reg.pk.cpersona;

      // Enceramos los parametros
      itemComponent.mcampos.parametros = {};
      itemComponent.mcampos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
      itemComponent.mcampos.parametros.cpersona = reg.pk.cpersona + '|long';
      itemComponent.mcampos.parametros.ccompania = reg.pk.ccompania;

      //Parametro para no ejecutar firma de documento
      itemComponent.mcampos.firma = 'false';

      //Para presemtar la firma en docuemtnos compartidos por naturales y juridicos
      itemComponent.mcampos.parametros.firmaJuridica = true;

      //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
      itemComponent.mcampos.rutas = this.inicializarRutas(reg);

      itemComponent.ejecutarFirma();
    });
  }

  inicializarRutas(reg: any) {
    return {
      sucursal: String(this.appService.dtoServicios.mradicacion.csucursal),
      identificacion: String(reg.identificacion)
    };
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    //PARAMETRIZACION DIGITALIZACION DE DOCUMENTOS
    const mfiltroparametros = {
      "pk_codigo": "DIGITALIZAR_DOCUMENTOS"
    };
    const consultaDigDocumentos = super.crearConsulta('TgenParametros', 'Y', 't.nombre', mfiltroparametros, null, null);
    this.addConsultaCatalogos('TGENPARAMETROS', consultaDigDocumentos, null, null);

    const mfiltrop = {};
    mfiltrop['pk.codigo'] = 'PORCENTAJE_COMPRESION_PDF';
    const consultaParam = super.crearConsulta('TgenParametros', 'N', 't.pk', mfiltrop, null);
    this.addConsultaCatalogos('PORCENCOMPRESION', consultaParam, null, null);

    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos(resp) {
    let ldigdocumentos = resp.TGENPARAMETROS;
    if (ldigdocumentos && ldigdocumentos.length > 0) {
      this.digitalizarDocumentos = ldigdocumentos[0].texto === 'true' ? true : false;
    } else {
      this.digitalizarDocumentos = false;
    }

    if (resp.PORCENCOMPRESION) {
      this.porcentajeCompresion = resp.PORCENCOMPRESION?.texto;
    }
  }

}
