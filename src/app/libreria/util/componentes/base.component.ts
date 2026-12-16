import { Router } from '@angular/router';
import { ElementRef, ViewChild } from '@angular/core';
import { NgForm } from '@angular/forms';
import { DtoConsulta, DtoMantenimiento, Consulta, Mantenimiento } from '../../servicios/cima-lib-dto.component';
import { AppService } from '../../servicios/cima-lib-app.service';
import { v4 as uuidv4 } from 'uuid';
declare var $: any;
/**
 * Para los charts
 */
declare var Chart: any;

export abstract class BaseComponent {

  /** Variable que indica si la pagina es de autoconsulta.  */
  public autoconsulta: boolean = false;
  /** Variable que verifica si envio una peticion al core y esta en ejecucion.  */
  public enproceso: boolean = false;
  /** Variable que verifica si envio una peticion al core y esta en ejecucion.  */
  public grabo: boolean = false;
  /** Variable que verifica si se ha realizado una consulta.  */
  public consulto: boolean = false;
  /**true, Indica que la transaccion permite eliminar registros.*/
  public del: boolean = false;
  /**true, Indica que la transaccion permite insertar datos.*/
  public ins: boolean = false;
  /** Variable editar original, sin cambiar cuando es formulario */
  public editarorg: boolean = false;
  /** true indica que permite el ingreso de datos, de un solo registro. */
  public editable: boolean = false;

  /**true, Indica que se puede visualizar documentos.*/
  public docview: boolean = false;
  /**true, Indica que se puede subir documentos.*/
  public docup: boolean = false;
  /**true, Indica que se puede bajar documentos.*/
  public docdown: boolean = false;

  /**Titulo de la transaccion. */
  /** true indica que permite el ingreso de datos en un form, de un solo registro. */
  public formeditable = false;
  /**Codigo del modulo.*/
  public mod: any = null;
  /**Codigo de transaccion.*/
  public tran: any = null;
  /**Permisos acciones por pantalla.*/
  public permisos: any = {};
  /**Titulo de la transaccion. */
  public titulo: string;
  /**Referencia al bean hijo, utilizado para ejecuatr postQuery y postCommit */
  public componentehijo: any;
  /**Referencia al bean del componente principal usado desde el componente BpmDatos */
  public componenteprincipal: any;
  /**Referencia al form de filtros por defecto de una pagina */
  public formFiltrosBase: NgForm;
  /**Lista de objetos Consulta, a enviar al core para ejecutar consultas. */
  lconsulta: DtoConsulta[] = [];
  /**Lista de registros originales de consulta. */
  public lregistrosOriginales: any = [];
  /**Lista de objetos Mantenimiento, a enviar al core para ejecutar mantenimientos. */
  lmantenimiento: DtoMantenimiento[] = [];
  /**Lista de objetos que contienen definicion de entity beans vacios con los cuales se crea nuevos entity beans. */
  // protected registroNuevo: any = { 'pk': [] };
  protected registroNuevo: any = { 'mdatos': { 'pk': {} }, 'actualizar': false, 'idreg': 0, 'esnuevo': true, 'pk': {} };
  /**Lista de registros de trabajo del bean. */
  public lregistros: any = [];
  /**Lista de registros a eliminar. */
  public lregistroseliminar: any = [];
  /**Registro de trabajo. */
  public registro: any = { 'mdatos': { 'pk': {} }, 'pk': {} };
  /**Registro seleccionado de un ptable, con los datos originales antes del registro. */
  protected registroSeleccionado: any = { 'mdatos': { 'pk': {} }, 'pk': {} };
  /**Objeto que gurada datos temporales utiiados en la transaccion. */
  public mcampos: any = { camposfecha: {} };
  /**Objeto que contiene filtros del entity bean. */
  public mfiltros: any = {};
  /**Objeto que contiene filtros a ser procesados sin like. */
  public mfiltrosigual: any = {};
  /**Objeto que contiene filtros especiales del entity bean. */
  public mfiltrosesp: any = {};
  /**Campos de control a enviar en consultas. */
  public rqConsulta: any = { 'mdatos': {} };
  /**Campos de control a enviar en consultas. */
  public rqConsultaArchivo: any = { 'mdatos': {} };
  /**Campos de control a enviar en consultas. */
  public rqConsultaCatalogos: any = { 'mdatos': {} };
  /**Campos de control a enviar en consultas. */
  public rqMantenimiento: any = { 'mdatos': {} };
  /**Variable generica para mostrar un dialogo por defecto en las paginas de mantenimiento de registros. */
  public mostrarDialogoGenerico = false;
  /**Objeto que contine respuesta core resultado de un mantenimeinto o conuslta. */
  public respuestacore: any = {};
  /**Objeto usado mayormente en los lovs, indica si se deshabilita o no los filtros */
  public mdesabilitaFiltros: any = {};
  /**Formato de fecha para el componente datepicker de primeng */
  public formatofecha: string = 'yy-mm-dd';
  /**Metadata de objetos Consulta de catalogos, a enviar al core para ejecutar consultas. */
  protected metadataCatalogos: any = { orden: 0 };
  /** Variable usada para almacenar los archivos a guardar  */
  protected marchivosng: any = {};
  /** Variable usada para almacenar los archivos de imagenes que se retornan en base64  */
  public marchivosngstr: any = {};
  /**Metadata de objetos Consulta de imagenes, a enviar al core para ejecutar consultas. */
  protected metadataImagenes: any = {};
  /**Variable usado en los formularios para indicar si se ha ejecutado el boton de validar. */
  public formvalidado: boolean = false;
  /**Variable que indica si se debe verificar que se haya ejecutado el boton de validar form. */
  public verificaValidacionForm: boolean = true;
  /**Variable que indica si se debe validar los filtros de consulta. */
  public validaFiltros: boolean = true;
  /**Variable que indica si se limpia los mensajes con cada peticion. */
  public limpiamsgprevios: boolean = true;
  /** Variable que indica si la pagina es de autoconsulta.  */
  public muestraloading: boolean | undefined = true;

  /**Id de una tarea del flujo del bpm. */
  public idtarea: number;
  /**Id de la instancia del flujo del bpm. */
  public idflujo: number;
  public cbaseconocimiento: number;
  public cproceso: number;
  public ctareadefinicion: number;
  /**Comentario de la ejecucion de una tarea bpm. */
  public bpmcomentario: string;
  /**Comentario de la ejecucion de una tarea bpm. */
  public bpmresultadotarea: string;
  /**Muestra el dialogo de ejecucion exitosa de tarea. */
  public bpmMostrarDialogoExito: boolean = false;
  /**Mensaje de exito. */
  public bpmMensajeExito: any = '';
  /**Muestra el dialogo de ejecucion exitosa de tarea. */
  public bpmMensajeFin: any = '';

  /**Lista de operadores*/
  public loperadores: any = [{ label: '', value: '' }, { label: 'Suma', value: '+' }, { label: 'Resta', value: '-' }, { label: 'Porcentaje', value: '%' }];

  public lafirmacion: any = [{ label: 'SI', value: true }, { label: 'NO', value: false }];

  // Referencia a objeto de tipo ActivatedRoute, para poder recibir parametros
  protected route: any;

  /** Componente de datos del bpm*/
  public componentebpm: any = null;

  /** Componente de datos del bpm*/
  public componentedocs: any = null;

  public acumularmensajes: any = false;

  /** Anio actual inicializado al cargar una pagina*/
  public anioactual: any = null;

  /** Mes actual inicializado al cargar una pagina*/
  public mesactual: any = null;

  /** Dia actual inicializado al cargar una pagina*/
  public diaactual: any = null;

  /** Fecha actual inicializado al cargar una pagina*/
  public fechaactual: any = null;

  /** Fecha actual inicializado al cargar una pagina*/
  public fechaactualinteger: any = null;

  /** Usado en el 'postQueryEntityBean' se llama al metodo crearNuevo() automaticamente cuando no trae registros, hay casos que no se requiere llamar autom.*/
  public llamarnuevo: any = true;

  /* Usado en el manejo de 'camposfecha' para control cuando los campos son dinamicos manejan varios tipos de datos en el mismo atributo */
  public camposdinamicos: any = false;

  /** Identificador del Tab en la que esta cargado la pantalla*/
  public tabid: any = null;

  /** Indice del tab*/
  public tabindex: number = 0;

  /** Tipo de input password-visible: para:ionic */
  public inputPwdVisible: any = 'password';

  public ANIO_VIGENTE: any = 3000;

  /** Indica que es un Lov*/
  public isLov = false;

  /* Fechas espaniol */
  public locale_es = {
    firstDayOfWeek: 1,
    dayNames: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'],
    dayNamesShort: ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'],
    dayNamesMin: ['DO', 'LU', 'MA', 'MI', 'JU', 'VI', 'SA'],
    monthNames: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'],
    monthNamesShort: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
    today: 'Hoy',
    clear: 'Borrar'
  };

  public msgfiltrosreq = 'FILTROS REQUERIDOS';

  public opcBasicasChar = {
    tooltips: {
      callbacks: {
        title: function (tooltipItem, data) {
          return '';
        },
        label: function (tooltipItem, data) {
          return data['datasets'][tooltipItem['datasetIndex']]['data'][tooltipItem['index']];
        },
        afterLabel: function (tooltipItem, data) {
          return '';
        }
      },
      bodyFontSize: 8
    },
    layout: {
      padding: {
        left: 20
      }
    }
  };

  //Para controalar el foco en los dialogos
  activefocus: boolean = false;

  accordionState: boolean = false;

  //Nombre del archivo a indicar en el sistema
  nombreArchivoGeneral: string | null = null;

  constructor(public router: Router, public appService: AppService, public entityBean: string, public alias: string, public esform: boolean, private espkcompuesto = true) {
    this.entityBean = this.obtenerBean(this.entityBean);

    this.fechaactual = new Date();
    this.fechaactualinteger = this.fechaToInteger(this.fechaactual);
    this.anioactual = this.fechaactual.getFullYear();
    this.mesactual = this.fechaactual.getMonth() + 1;
    this.diaactual = this.fechaactual.getDay();
  }

  init(formFiltrosPagina: any = null, route = null) {
    this.route = route;
    this.formFiltrosBase = formFiltrosPagina;

    // es usado cuando no es multitab y la variable: skipLocationChange=false, y cuando la pagina se carga directo desde url y no desde el menu
    // funciona cuando en la pagina se ha colocado manualmente el modulo y transaccion antes del init
    if ((!this.appService.isMultiTab) && !this.estaVacio(this.mod) && !this.estaVacio(this.tran)) {
      let configMenuItem: any = null;
      let path = '/' + this.mod + '-' + this.tran;
      const menuItem = this.appService.obtenerDefinicionMenuItem(path);
      if (menuItem !== null) {
        configMenuItem = menuItem.menuconfig;
      }
      if (this.estaVacio(configMenuItem)) {
        configMenuItem = {};
      }
      let cpagina = path;
      if (cpagina.indexOf('/') == 0) {
        cpagina = cpagina.replace('/', '');
      }
      const tabitem = this.appService.obtenerNuevoTab(cpagina, configMenuItem);
      this.appService.llenarStoragePagina(tabitem, configMenuItem, path);
      this.appService.actualizaTitulo(configMenuItem.mod, configMenuItem.tran, configMenuItem.tit, path);
    }
    //

    this.tabindex = Number(sessionStorage.getItem('tabindexactual'));
    this.tabid = 'tab' + (this.tabindex + 1);
    let tabStorageItem: any = sessionStorage.getItem(this.tabid);

    if (!this.estaVacio(tabStorageItem) && tabStorageItem !== 'null') {
      tabStorageItem = JSON.parse(sessionStorage.getItem(this.tabid));
      this.titulo = tabStorageItem['titulo'];
      this.editarorg = (!this.estaVacio(tabStorageItem['upd']) && String(tabStorageItem['upd']).toLocaleLowerCase() === 'true');
      this.editable = this.clone(this.editarorg);
      this.del = (!this.estaVacio(tabStorageItem['del']) && String(tabStorageItem['del']).toLocaleLowerCase() === 'true');
      this.ins = (!this.estaVacio(tabStorageItem['ins']) && String(tabStorageItem['ins']).toLocaleLowerCase() === 'true');

      this.docview = (!this.estaVacio(tabStorageItem['docview']) && String(tabStorageItem['docview']).toLocaleLowerCase() === 'true');
      this.docup = (!this.estaVacio(tabStorageItem['docup']) && String(tabStorageItem['docup']).toLocaleLowerCase() === 'true');
      this.docdown = (!this.estaVacio(tabStorageItem['docdown']) && String(tabStorageItem['docdown']).toLocaleLowerCase() === 'true');

      if (this.estaVacio(this.mod)) {
        this.mod = this.estaVacio(tabStorageItem['m']) ? null : Number(tabStorageItem['m']);
      }
      if (this.estaVacio(this.tran)) {
        this.tran = this.estaVacio(tabStorageItem['t']) ? null : Number(tabStorageItem['t']);
      }
      this.autoconsulta = (tabStorageItem['ac'] !== null && String(tabStorageItem['ac']).toLocaleLowerCase() === 'true');
      if (!this.estaVacio(tabStorageItem['permisos'])) {
        try {
          this.permisos = JSON.parse(tabStorageItem['permisos']);
        } catch (error) { }
      } else {
        this.permisos = {};
      }
    }

    this.crearnuevoRegistro();
    this.inicializaFormulario();

    if (this.espkcompuesto) {
      this.mcampos = { camposfecha: { pk: {} } };
    }

    // No se consulta automaticamente cuando el componente es BPM o cuando el componente es DOCS y los DOCS son por producto, cuando es
    // por producto hay que agregar los filtros de producto y consultar manualmente
    if (
      (this.estaVacio(this.componentebpm))
      && (this.estaVacio(this.componentehijo.esdocsporproducto) || !this.componentehijo.esdocsporproducto)
      && (this.estaVacio(this.componentehijo.consultarCatalogos))
      && this.autoconsulta
      && (this.estaVacio(this.componentehijo.componenteprincipal?.componentebpm))
    ) {
      this.componentehijo.consultar();
    }

    this.initBpm();
    this.initDocumentos();
  }

  initLov(formFiltrosPagina: any = null, route = null) {
    this.route = route;
    this.formFiltrosBase = formFiltrosPagina;

    this.tabindex = Number(sessionStorage.getItem('tabindexactual'));
    this.tabid = 'tab' + (this.tabindex + 1);
    let tabStorageItem: any = sessionStorage.getItem(this.tabid);
    if (!this.estaVacio(tabStorageItem) && tabStorageItem !== 'null') {
      tabStorageItem = JSON.parse(sessionStorage.getItem(this.tabid));
      this.titulo = tabStorageItem['titulo'];
      this.editarorg = (!this.estaVacio(tabStorageItem['upd']) && String(tabStorageItem['upd']).toLocaleLowerCase() === 'true');
      this.editable = this.clone(this.editarorg);
      this.del = (!this.estaVacio(tabStorageItem['del']) && String(tabStorageItem['del']).toLocaleLowerCase() === 'true');
      this.ins = (!this.estaVacio(tabStorageItem['ins']) && String(tabStorageItem['ins']).toLocaleLowerCase() === 'true');

      this.docview = (!this.estaVacio(tabStorageItem['docview']) && String(tabStorageItem['docview']).toLocaleLowerCase() === 'true');
      this.docup = (!this.estaVacio(tabStorageItem['docup']) && String(tabStorageItem['docup']).toLocaleLowerCase() === 'true');
      this.docdown = (!this.estaVacio(tabStorageItem['docdown']) && String(tabStorageItem['docdown']).toLocaleLowerCase() === 'true');

      this.mod = this.estaVacio(tabStorageItem['m']) ? null : Number(tabStorageItem['m']);
      this.tran = this.estaVacio(tabStorageItem['t']) ? null : Number(tabStorageItem['t']);
      if (!this.estaVacio(tabStorageItem['permisos'])) {
        try {
          this.permisos = JSON.parse(tabStorageItem['permisos']);
        } catch (error) { }
      } else {
        this.permisos = {};
      }
    }
  }

  // Este init se ejecuta en el scope del componente donde esta declarado el bpmcomponent
  initBpm() {
    if (this.estaVacio(this.componentebpm)) {
      return;
    }
    this.route['queryParams'].subscribe((p: any) => {
      // Si no es el mismo tab no hace nada
      if (!this.esTabActual()) {
        return;
      }
      if (p.bpm) {
        const bpm = JSON.parse(p.bpm);

        // Si es diferente, se esta llamando a la misma transaccion de bpm pero con otra tarea, preguntar si desea consultar
        if (this.estaVacio(this.componentebpm.mfiltros.pk_ctarea)) {
          this.ejecutaIniciaBpm(bpm);
        } else if (this.componentebpm.mfiltros.pk_ctarea !== bpm.idtarea) {
          this.appService.dtoServicios.confirmationService.confirm({
            header: 'Confirmación',
            message: 'Está seguro de recargar la página?',
            icon: 'pi pi-exclamation-circle',
            rejectButtonStyleClass: 'min-w-40',
            acceptButtonStyleClass: 'min-w-40',
            acceptLabel: 'Sí',
            rejectLabel: 'No',
            acceptIcon: 'pi pi-check',
            rejectIcon: 'pi pi-times',
            // rejectButtonProps: {
            //   label: 'No',
            //   icon: 'pi pi-times',
            //   outlined: true,
            //   size: 'small'
            // },
            // acceptButtonProps: {
            //   label: 'Si',
            //   icon: 'pi pi-check',
            //   size: 'small',
            // },
            accept: () => {
              this.ejecutaIniciaBpm(bpm);
              this.componentehijo.ngOnInit();
            }
          });

        }
      }
    });
  }

  esTabActual() {
    /** Cuando se carga una pagina, los 'activated routes' de todos los tabs se llaman a traves del subscribe directamente sin pasar por,
     *  el init, por eso hay que controlar en el caso de las paginas BPM, ya que estas tienen el 'activated route' para paso de parametros
     */
    const tabindex = Number(sessionStorage.getItem('tabindexactual'));
    const tabidruta = 'tab' + (tabindex + 1);
    // Si no es el mismo tab no hace nada
    return this.tabid === tabidruta;
  }

  async ejecutaIniciaBpm(bpm) {
    // Por defecto toma como principal al componente donde esta declarado el bpmcomponent, a menos que se especifique otro
    if (this.estaVacio(this.componentebpm.componenteprincipal)) {
      this.componentebpm.componenteprincipal = this.componentehijo;
    }

    this.idflujo = bpm.idflujo;
    this.idtarea = bpm.idtarea;
    this.cbaseconocimiento = bpm.cbcon;
    this.cproceso = bpm.cproc;
    this.ctareadefinicion = bpm.ctdef;

    this.componentebpm.componenteprincipal.idflujo = bpm.idflujo;
    this.componentebpm.componenteprincipal.idtarea = bpm.idtarea;
    this.componentebpm.componenteprincipal.cbaseconocimiento = bpm.cbcon;
    this.componentebpm.componenteprincipal.cproceso = bpm.cproc;
    this.componentebpm.componenteprincipal.ctareadefinicion = bpm.ctdef;

    this.mfiltros = bpm.mfiltros;
    this.mfiltrosigual = bpm.mfiltros;
    this.componentebpm.mfiltros.pk_cflujo = this.idflujo;
    this.componentebpm.mfiltros.pk_ctarea = this.idtarea;

    await this.componentebpm.consultar();
    if (this.estaVacio(this.componentehijo.consultarCatalogos)) {
      this.componentehijo.consultar();
    }
  }

  initDocumentos() {
    if (this.componentedocs == null || this.componentedocs === undefined) {
      return;
    }
    if (this.estaVacio(this.componentedocs.componenteprincipal)) {
      this.componentedocs.componenteprincipal = this.componentehijo;
    }
    // SE ASUME SCOPE COMPONENTEBPM Y SE EXTRAE INFORMACION
    if (!this.estaVacio(this.mfiltros.pk_cflujo)) {
      this.componentedocs.idflujo = this.mfiltros.pk_cflujo;
    }
    if (!this.estaVacio(this.mfiltros.pk_ctarea)) {
      this.componentedocs.idtarea = this.mfiltros.pk_ctarea;
    }
    // SI ESTA VACIO EL CAMPO pk_cflujo NO ESTOY EN EL BPM Y HAY QUE CONSULTAR MANUALMENTE LOS DOCS
    if (this.estaVacio(this.mfiltros.pk_cflujo)) {
      // this.componentedocs.consultar();
    }
  }

  obtenerBean(nombreBean): string {
    if (nombreBean.indexOf('Dto') <= 0 && !this.appService.dtoServicios.config.isbackendjava) {
      nombreBean = nombreBean + 'Dto';
    }
    return nombreBean;
  }

  /* Unicamente debe ser llamado desde el init, */
  inicializaFormulario() {
    if (this.esform && (this.editable || this.ins)) {  // esform: true es un formulario, false es una grilla.
      this.editable = false; // para habilitar el boon de edicion cuando es un formulario.
      this.formeditable = true;
      this.componentehijo.crearNuevo();
    } else {
      this.formeditable = false;
    }
  }

  /**Habilita el formulario para edicion. */
  public deshabilitarEdicion(): void {
    this.editable = false;
  }

  /**Deshabilita el formulario para edicion, y muestra botones de aceptar y cancelar.
   * Permite ingresar información en los campos tipo input.
  */
  public habilitarEdicion(): boolean {
    this.editable = true;
    return this.editable;
  }

  clone(obj: any) {
    return JSON.parse(JSON.stringify(obj), this.appService.dtoServicios.dateParser);
  }

  /**Ejecuta el metodo actualizar definido en el componentehijo. */
  actualizar(params?: { closeDialog?: boolean }) {
    if (this.estaVacio(params)) {
      params = { closeDialog: true };
    }

    const lregistrosaux = [...this.lregistros];
    if (!this.estaVacio(this.registro)) {
      this.limpiarMensajes();
      const str = JSON.stringify(this.registro).toUpperCase();
      if (str.includes(' FROM ') || str.includes(' SELECT ') || str.includes(' INSERT ') || str.includes(' UPDATE ') || str.includes(' DELETE ') || str.includes(' WHERE ')) {
        this.mostrarMensajeError('USTED ESTA INGRESANDO CARACTERES NO VALIDOS');
        return;
      }
    }
    if (this.registro.esnuevo && !this.existe(this.registro)) {
      lregistrosaux.push(this.registro);
    } else {
      const index = this.lregistros.findIndex(n => n.idreg === this.registroSeleccionado.idreg);
      if (index >= 0) {
        lregistrosaux[index] = this.registro;
        this.registroSeleccionado = this.registro;
      } else {
        this.mostrarMensajeWarn('REGISTRO NO ACTUALIZADO');
      }
    }
    this.lregistros = lregistrosaux;
    if (params?.closeDialog) {
      this.mostrarDialogoGenerico = false;
    }
  }

  /**Ejecuta el metodo cancelar definido en el componentehijo. */
  cancelar() {
    this.limpiarMensajes();
    this.mostrarDialogoGenerico = false;
    this.registro = this.registroSeleccionado;
  }

  actualizarFormulario() {
    this.formvalidado = true;
    this.deshabilitarEdicion();
    this.actualizar();
  }

  // ELIMINADOS *******************************************************************************************

  /**Ejecuta el metodo cancelar definido en el componentehijo. */
  eliminar() {
    const lregistrosaux = [...this.lregistros];

    for (const i in lregistrosaux) {
      if (lregistrosaux.hasOwnProperty(i)) {
        const item = lregistrosaux[i];
        if (JSON.stringify(item) === JSON.stringify(this.registroSeleccionado)) {
          lregistrosaux.splice(Number(i), 1);
          break;
        }
      }
    }
    //    if (lregistrosaux.indexOf(this.registroSeleccionado) >= 0) {
    //      lregistrosaux.splice(this.lregistros.indexOf(this.registroSeleccionado), 1);
    //    }

    if (!this.registro.esnuevo && this.lregistroseliminar.filter(n => n.idreg === this.registroSeleccionado.idreg).length <= 0) {
      this.lregistroseliminar.push(this.registroSeleccionado);
    }
    this.lregistros = lregistrosaux;
    this.mostrarDialogoGenerico = false;
  }

  /**Ejecuta el metodo de lov de operaciones del componente hijo de vista. */
  mostrarLovOperacionVista() {
    this.componentehijo.mostrarLovOperacionVista();
  }

  /**
   * Campos que se llenan en la pagina y componente del LOV.
   * @param mcampos Variables utilizadas en el lov.
   */
  manejarDatosLovOperacionVista(resp: any) {
    this.componentehijo.manejarDatosLovOperacionVista(resp);
  }

  /**Ejecuta el metodo de lov de operaciones del componente hijo de plazo fijo. */
  mostrarLovOperacionPlazo() {
    this.componentehijo.mostrarLovOperacionPlazo();
  }

  /**
   * Campos que se llenan en la pagina y componente del LOV.
   * @param mcampos Variables utilizadas en el lov.
   */
  manejarDatosLovOperacionPlazo(resp: any) {
    this.componentehijo.manejarDatosLovOperacionPlazo(resp);
  }

  /**Ejecuta el metodo de lov de operaciones del componente hijo de cartera. */
  mostrarLovOperacionCartera() {
    this.componentehijo.mostrarLovOperacionCartera();
  }

  /**
   * Campos que se llenan en la pagina y componente del LOV.
   * @param mcampos Variables utilizadas en el lov.
   */
  manejarDatosLovOperacionCartera(resp: any) {
    this.componentehijo.manejarDatosLovOperacionCartera(resp);
  }

  // CONSULTA ***********************************
  /**Adiciona un objeto Mantenimiento, asociado a un entity bean a grabar
   * Se puede consultar varias tablas en un solo request.
  */
  crearConsulta(bean: string, lista: string, orderby: string, mfiltros: any, mfiltrosesp: any, mfiltrosigual: any = null): Consulta {
    bean = this.obtenerBean(bean);
    const consulta = new Consulta();
    consulta.inicializar(bean, lista, orderby, mfiltros, mfiltrosesp, mfiltrosigual);
    return consulta;
  }

  /**Consulta la primera pagina */
  consultar(params?: { baseurl?: string }) {
    if (this.estaVacio(params)) {
      params = {};
    }
    if (!this.validaFiltrosConsulta()) {
      console.log('Filtros de consulta no validos');
      return;
    } else {
      this.ejecutarConsulta({ tipo: 'C', baseurl: params?.baseurl });
    }
  }

  /**Consulta la pagina anterior de bloque de registros */
  consultarAnterior(params?: { baseurl?: string }) {
    this.ejecutarConsulta({ tipo: 'A', baseurl: params?.baseurl });
  }

  /**Consulta la siguiente pagina de bloque de registros */
  consultarSiguiente(params?: { baseurl?: string }) {
    this.ejecutarConsulta({ tipo: 'S', baseurl: params?.baseurl });
  }

  /**Encerar lista de consulta. */
  encerarConsulta(): void {
    this.lconsulta = [];
  }

  /**Valida el formulario de filtros de consulta. */
  validaFiltrosConsulta(mensaje = 'FILTROS DE CONSULTA REQUERIDOS'): boolean | null {
    if (this.validaFiltros && this.formFiltrosBase !== undefined && this.formFiltrosBase !== null) {
      if (!this.formFiltrosBase.valid) {
        console.log('Formulario de filtros no valido mostrarMensajeError');
        this.mostrarMensajeError(mensaje);
      }
      return this.formFiltrosBase.valid;
    }
    return true;
  }

  /**Valida el formulario de filtros de consulta. */
  validaFiltrosRequeridos(mensaje = 'FILTROS DE CONSULTA REQUERIDOS'): boolean {
    if (this.estaVacio(this.mfiltros, true) && this.estaVacio(this.mfiltrosesp, true) && this.estaVacio(this.mfiltrosigual, true)) {
      this.mostrarMensajeError(mensaje);
      return false;
    }
    return true;
  }

  /**Adiciona un objeto Consulta, asociado a un entity bean a consultar
   * Se puede consultar varias tablas en un solo request.
  */
  addConsulta(consulta: Consulta) {
    this.addConsultaPorAlias(this.alias, consulta);
  }

  /**Adiciona un objeto Consulta dado un alias, asociado a un entity bean a consultar
   * Se puede consultar varias tablas en un solo request.
  */
  addConsultaPorAlias(alias: string, consulta: Consulta) {
    const dtoconsulta = new DtoConsulta();
    dtoconsulta.alias = alias;
    dtoconsulta.consulta = consulta;
    this.lconsulta.push(dtoconsulta);
  }

  /**Entrega un objeto consulta dado el alias. */
  getConsulta(alias: string): Consulta {
    let consulta: Consulta;
    for (const i in this.lconsulta) {
      if (this.lconsulta.hasOwnProperty(i)) {
        const dto: DtoConsulta = this.lconsulta[i];
        if (dto.alias === alias) {
          consulta = dto.consulta;
          break;
        }
      }
    }
    return consulta;
  }

  private ejecutarConsulta(params: { tipo: string, baseurl?: string }): void {
    this.limpiarMensajes();
    if (this.enproceso) {
      return;
    }

    this.enproceso = true;
    // Objeto con que contiene 1..n beans a consultar
    const rq = this.getRequestConsulta(params.tipo!);

    this.appService.dtoServicios.ejecutarConsultaRest(rq, { tabindex: this.tabindex, baseurl: params.baseurl, loading: this.muestraloading })
      .subscribe({
        next: resp => {
          this.enproceso = false;
          if (this.componentehijo.postQuery) {
            try {
              this.componentehijo.postQuery(resp);
            } catch (e) { console.log(e); }
          }

          let pTabId = this.tabid;
          // if (!this.appService.isMultiTab) {
          //   pTabId = null;
          // }
          this.appService.dtoServicios.llenarMensaje(pTabId, resp, { muestraexito: false, limpiamsg: this.limpiamsgprevios }); // solo presenta errores.
          this.respuestacore = resp;
          this.consulto = true;
        },
        error: error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
          this.enproceso = false;
          this.consulto = false;
        }
      });
  }

  public ejecutarConsultaGenericaPost(url: string, rq, loading = false) {
    this.limpiarMensajes();
    if (this.enproceso) {
      return; // Si esta en ejecucion al core no volver a consultar.
    }
    this.enproceso = true;
    this.appService.dtoServicios.ejecutarConsultaRestGenericaPost(url, rq, loading)
      .subscribe(
        {
          next: resp => {
            this.enproceso = false;
            if (this.componentehijo.postQueryGenerico) {
              this.componentehijo.postQueryGenerico(resp);
            }
            this.respuestacore = resp;
            this.consulto = true;
          },
          error: error => {
            this.appService.dtoServicios.manejoError(this.tabid, error);
            this.enproceso = false;
            this.consulto = false;
          }
        });
  }

  public ejecutarConsultaGenericaGet(url: string, rq, loading = false) {
    this.limpiarMensajes();
    if (this.enproceso) {
      return; // Si esta en ejecucion al core no volver a consultar.
    }
    this.enproceso = true;
    this.appService.dtoServicios.ejecutarConsultaRestGenericaGet(url, rq, loading)
      .subscribe({
        next: resp => {
          this.enproceso = false;
          if (this.componentehijo.postQueryGenerico) {
            this.componentehijo.postQueryGenerico(resp);
          }
          this.respuestacore = resp;
          this.consulto = true;
        },
        error: error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
          this.enproceso = false;
          this.consulto = false;
        }
      });
  }

  /**Entrega la metadata a enviar al core para realizar consultas. */
  public getRequestConsulta(tipo: string) {
    const metadata = new Object();
    // Adiciona campos de control de consutas.
    for (const i in this.rqConsulta) {
      if (this.rqConsulta.hasOwnProperty(i)) {
        metadata[i] = this.rqConsulta[i];
      }
    }
    // adiciona metadata de los entitybean a consultar
    for (const i in this.lconsulta) {
      if (this.lconsulta.hasOwnProperty(i)) {
        const dto: DtoConsulta = this.lconsulta[i];
        if (!(tipo === 'S' && (this.lregistros == null || this.lregistros.length <= 0))) {
          dto.consulta.setPagina(tipo);
        }
        metadata[dto.alias] = dto.consulta;
      }
    }
    // En MOVIL agregar modulo y transaccion
    if (this.appService.dtoServicios.config.ismovil) {
      if (this.estaVacio(this.mod) || this.estaVacio(this.tran)) {
        this.appService.dtoServicios.mostrarAlertaMovil('Mensaje', 'Módulo y Transacción requerido');
        return null;
      }
      if (this.estaVacio(metadata['cmodulo'])) {
        metadata['cmodulo'] = this.mod;
        metadata['ctransaccion'] = this.tran;
      }
    }
    return metadata;
  }


  /**Entrega la metadata a enviar al core para realizar consultas de archivos. */
  public getRequestConsultaImagen() {
    this.rqConsultaArchivo.mdatos.CODIGOCONSULTA = 'ARCHIVO';
    this.rqConsultaArchivo.mdatos.inbytes = false;
    this.rqConsultaArchivo.mdatos['cpersonas'] = {};
    for (const alias in this.metadataImagenes) {
      if (this.metadataImagenes.hasOwnProperty(alias)) {
        this.rqConsultaArchivo.mdatos['cpersonas'][alias] = this.metadataImagenes[alias]['cpersona'];
      }
    }

    const metadata = new Object();
    // Adiciona campos de control de consutas.
    for (const i in this.rqConsultaArchivo) {
      if (this.rqConsultaArchivo.hasOwnProperty(i)) {
        metadata[i] = this.rqConsultaArchivo[i];
      }
    }
    // En MOVIL agregar modulo y transaccion
    if (this.appService.dtoServicios.config.ismovil) {
      if (this.estaVacio(this.mod) || this.estaVacio(this.tran)) {
        this.appService.dtoServicios.mostrarAlertaMovil('Mensaje', 'Módulo y Transacción requerido');
        return null;
      }
      if (this.estaVacio(metadata['cmodulo'])) {
        metadata['cmodulo'] = this.mod;
        metadata['ctransaccion'] = this.tran;
      }
    }
    return metadata;
  }

  protected ejecutarConsultaImagenes(params: { baseurl?: string } = {}) {
    this.limpiarMensajes();
    if (this.enproceso) {
      // return; // Si esta en ejecucion al core no volver a consultar.
    }
    this.enproceso = true;
    // Objeto con que contiene 1..n beans a consultar
    const rq = this.getRequestConsultaImagen();
    this.appService.dtoServicios.ejecutarConsultaRest(rq, { tabindex: this.tabindex, baseurl: params.baseurl, loading: this.muestraloading })
      .subscribe({
        next: resp => {

          let pTabId = this.tabid;
          // if (!this.appService.isMultiTab) {
          //   pTabId = null;
          // }
          this.appService.dtoServicios.llenarMensaje(pTabId, resp, { muestraexito: false, limpiamsg: this.limpiamsgprevios }); // solo presenta errores.
          if (!this.estaVacio(resp['imagenes'])) {
            for (const key in this.metadataImagenes) {
              if (this.metadataImagenes.hasOwnProperty(key)) {
                this.marchivosngstr[key] = 'data:image/jpg;base64,' + resp['imagenes'][key];
              }
            }
          }
          this.enproceso = false;
          if (this.componentehijo.postQueryImagenes) {
            try {
              this.componentehijo.postQueryImagenes(resp);
            } catch (e) { console.log(e); }
          }
        },
        error: error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
          this.enproceso = false;
        }
        // finalizacion
      });
  }

  protected actualizaArchivoNg(key, strimagen) {
    if (this.estaVacio(key)) {
      return;
    }
    this.marchivosngstr[key] = 'data:image/jpg;base64,' + strimagen;
  }

  protected encerarConsultaImagenes() {
    this.metadataImagenes = {};
  }

  /**Adiciona un objeto Consulta dado un alias, asociado a un entity bean a consultar
   * Se puede consultar varias tablas en un solo request.
  */
  addConsultaImagen(alias: string, cpersona: number) {
    if (this.estaVacio(alias)) {
      return;
    }
    this.metadataImagenes[alias] = {};
    this.metadataImagenes[alias]['cpersona'] = cpersona;
  }

  addCatalogoPostQuery(postquerycallback) {
    this.metadataCatalogos['postquery'] = postquerycallback;
  }

  public encerarConsultaCatalogos() {
    this.metadataCatalogos = { orden: 0 };
    this.rqConsultaCatalogos = { 'mdatos': {} };
  }
  public ejecutarConsultaCatalogos(params?: { autoconscatalogo: boolean; baseurl?: string }): void {
    if (this.estaVacio(params)) {
      params = { autoconscatalogo: true };
    }
    this.limpiarMensajes();

    // Objeto con que contiene 1..n beans a consultar
    const rq: any = this.getRequestConsultaCatalogos();
    rq['grabarlog'] = '0';
    this.appService.dtoServicios.ejecutarConsultaRest(rq, { tabindex: this.tabindex, baseurl: params?.baseurl || '', loading: this.muestraloading })
      .subscribe({
        next: resp => {
          let pTabId = this.tabid;
          // if (!this.appService.isMultiTab) {
          //   pTabId = null;
          // }
          this.appService.dtoServicios.llenarMensaje(pTabId, resp, { muestraexito: false, limpiamsg: this.limpiamsgprevios }); // solo presenta errores.

          for (let i = 1; i <= this.metadataCatalogos.orden; i++) {
            for (const key in this.metadataCatalogos) {
              if (!this.estaVacio(this.metadataCatalogos[key]['orden']) && this.metadataCatalogos[key]['orden'] === i) {
                if (this.metadataCatalogos.hasOwnProperty(key)) {
                  if (!this.estaVacio(this.metadataCatalogos[key]['callback'])) {
                    this.metadataCatalogos[key]['callback'](this.metadataCatalogos[key]['lista'], resp[key], this.metadataCatalogos[key]['campopk'],
                      this.metadataCatalogos[key]['agregaregistrovacio'], this.metadataCatalogos[key]['componentehijo'], this.metadataCatalogos[key]['etiquetakey']);
                  }
                }
              }
            }
          }

          if (this.componentehijo.postQueryCatalogos) {
            try {
              this.componentehijo.postQueryCatalogos(resp);
            } catch (e) { console.log(e); }
          }

          if (!this.estaVacio(this.metadataCatalogos['postquery'])) {
            this.componentehijo[this.metadataCatalogos['postquery']](resp);
          } else {
            // Si es autoconsulta, agregar consulta postquery
            if (this.autoconsulta && params.autoconscatalogo) {
              this.componentehijo.consultar();
            }
          }
        },
        error: error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        }
        // finalizacion
      });
  }

  /**Entrega la metadata a enviar al core para realizar consultas. */
  public getRequestConsultaCatalogos() {
    const tipo = 'C';
    const metadata = new Object();
    // Adiciona campos de control de consutas.
    for (const i in this.rqConsultaCatalogos) {
      if (this.rqConsultaCatalogos.hasOwnProperty(i)) {
        metadata[i] = this.rqConsultaCatalogos[i];
      }
    }
    // adiciona metadata de los entitybean a consultar
    for (const i in this.metadataCatalogos) {
      if (this.metadataCatalogos.hasOwnProperty(i)) {
        const dto: DtoConsulta = this.metadataCatalogos[i]['dto'];
        if (!this.estaVacio(dto) && !this.estaVacio(dto.consulta)) {
          dto.consulta.setPagina(tipo);
          metadata[dto.alias] = dto.consulta;
        }
      }
    }
    // En MOVIL agregar modulo y transaccion
    if (this.appService.dtoServicios.config.ismovil) {
      if (this.estaVacio(this.mod) || this.estaVacio(this.tran)) {
        this.appService.dtoServicios.mostrarAlertaMovil('Mensaje', 'Módulo y Transacción requerido');
        return null;
      }
      if (this.estaVacio(metadata['cmodulo'])) {
        metadata['cmodulo'] = this.mod;
        metadata['ctransaccion'] = this.tran;
      }
    }
    return metadata;
  }

  /**
   *
   * Adiciona un objeto Consulta dado un alias, asociado a un entity bean a consultar
   * Se puede consultar varias tablas en un solo request.
   * @param consulta
   * @param lista
   * @param callback
   * @param campopk
   * @param componentehijo
   * @param agregaRegistroVacio
   * @param etiquetakey Nombre del campo a utilizar como nombre, por defecto -> 'nombre'
   */
  addConsultaCatalogos(alias: string, consulta: Consulta, lista, callback, campopk = 'pk', componentehijo = null, agregaRegistroVacio = true, etiquetakey = 'nombre') {
    this.metadataCatalogos.orden = this.metadataCatalogos.orden + 1;
    const dtoconsulta = new DtoConsulta();
    dtoconsulta.alias = alias;
    dtoconsulta.consulta = consulta;
    this.metadataCatalogos[alias] = {};
    this.metadataCatalogos[alias]['orden'] = this.metadataCatalogos.orden;
    this.metadataCatalogos[alias]['dto'] = dtoconsulta;
    this.metadataCatalogos[alias]['lista'] = lista;
    this.metadataCatalogos[alias]['callback'] = callback;
    this.metadataCatalogos[alias]['campopk'] = campopk;
    this.metadataCatalogos[alias]['componentehijo'] = componentehijo;
    this.metadataCatalogos[alias]['agregaregistrovacio'] = agregaRegistroVacio;
    this.metadataCatalogos[alias]['etiquetakey'] = etiquetakey;
  }

  public llenaListaCatalogo(pLista: any, pListaResp, campopk = 'pk', agregaRegistroVacio = true, componentehijo = null, etiquetakey = 'nombre'): any {
    if (pLista == null || pLista === undefined) {
      return;
    }
    while (pLista.length > 1) {
      pLista.pop();
    }
    if (!agregaRegistroVacio && pLista.length > 0) {
      // pLista.push({ label: '...', value: null });
      pLista.pop();
    }
    if (campopk === null) {
      for (const i in pListaResp) {
        if (pListaResp.hasOwnProperty(i)) {
          pLista.push(pListaResp[i]);
        }
      }
      // pLista = pListaResp;
      return;
    }

    let cmapo1 = null;
    let cmapo2 = null;
    if (campopk.indexOf('.') > 0) {
      const arrpks = campopk.split('.');
      cmapo1 = arrpks[0];
      cmapo2 = arrpks[1];
    }
    for (const i in pListaResp) {
      if (pListaResp.hasOwnProperty(i)) {
        const reg = pListaResp[i];
        let etiqueta = reg.nombre;
        if (componentehijo !== null && etiquetakey !== 'nombre') {
          etiqueta = componentehijo.obtienePropiedadObjeto(reg, etiquetakey);
        }

        if (campopk.indexOf('pk') < 0) {
          pLista.push({ label: etiqueta, value: reg[campopk] });
        } else if (cmapo1 === null) {
          pLista.push({ label: etiqueta, value: reg.pk });
        } else {
          pLista.push({ label: etiqueta, value: reg[cmapo1][cmapo2] });
        }
      }
    }
  }

  /**Metodo que se ejecuta luego de realiar consultas fija id por cada registro. */
  public postQueryEntityBean(resp: any) {
    if (resp.cod !== 'OK' || resp[this.alias] === undefined) {
      return;
    }
    this.lregistros = [];
    const objresp = resp[this.alias];


    // Verifica si es objeto y lo agrega a la lista
    if (objresp !== null && !(objresp instanceof Array)) {
      this.lregistros.push(objresp);
    } else {
      this.lregistros = objresp;
    }

    // actualiza idreg de cada registro.
    if (this.lregistros !== null && this.lregistros instanceof Array) {
      for (const k in this.lregistros) {
        if (this.lregistros.hasOwnProperty(k)) {
          if (this.lregistros[k] !== undefined) {
            this.lregistros[k].idreg = Number(Math.floor((Math.random() * 100000) + 1) + "" + Math.floor((Math.random() * 1000) + 1));
          }
          if (this.lregistros[k] !== undefined && this.lregistros[k].hasOwnProperty('idreg')) {
            delete this.lregistros[k].id;
          }
          // Inicializa las fecha que son representadas como numero en la variable mcampos.camposfecha
          const reg = this.lregistros[k];
          this.generaCamposFechaRegistro(reg);
        }
      }
    }

    // clona los datos de la consulta original.
    if (this.lregistros !== null && this.lregistros !== undefined) {
      if (this.lregistros.length > 0) {
        this.registro = this.clone(this.lregistros[0]);
        if (this.esform) { this.formvalidado = true; this.editable = false; }
      } else {
        // if (this.esform) { this.componentehijo.crearNuevo(); } else { this.crearnuevoRegistro(); }
        if (this.llamarnuevo) {
          try {
            this.componentehijo.crearNuevo();
          } catch (e) { console.log(e); }
        }
        this.mostrarDialogoGenerico = false;
      }
      this.lregistrosOriginales = JSON.parse(JSON.stringify(this.lregistros));
    } else {
      this.lregistros = [];
      this.lregistrosOriginales = [];
      // if (this.esform) { this.inicializaFormulario(); } else { this.componentehijo.crearNuevo() } // Encerar para que no de undefined en la edicion de un registro.
      if (this.llamarnuevo) {
        try {
          this.componentehijo.crearNuevo();
        } catch (e) { console.log(e); }
      }
      this.mostrarDialogoGenerico = false;
    }
    // Encera registros a eliminar.
    this.lregistroseliminar = [];
  }

  public generaCamposFechaRegistro(reg: any) {
    for (const key in this.mcampos.camposfecha) {
      if (reg === undefined || reg == null) {
        continue;
      }
      if (this.mcampos.camposfecha.hasOwnProperty(key) && reg[key] !== undefined && reg[key] !== null) {
        // Si es objeto y tiene varios keys, entonces es pk
        if (typeof this.mcampos.camposfecha[key] === 'object' && this.mcampos.camposfecha[key] != null) {
          if (Object.keys(this.mcampos.camposfecha[key]).length > 0) {
            const objetopk = this.mcampos.camposfecha[key];
            for (const j in objetopk) {
              if (objetopk.hasOwnProperty(j)) {
                const datestr = reg['pk'][j].toString();
                // Si la long es diferente de 8 no es fecha
                if (datestr.length !== 8 || isNaN(datestr)) {
                  continue;
                }
                const anio = datestr.substr(0, 4);
                const mes = datestr.substr(4, 2);
                const dia = datestr.substr(6, 2);
                if (this.estaVacio(reg.mdatos['pk'])) {
                  reg.mdatos['pk'] = {};
                }
                reg.mdatos['pk'][j] = new Date(anio + '-' + mes + '-' + dia + ' 00:00:00');
              }
            }
          }
        } else {         // De lo contrario es un campo normal
          const datestr = reg[key].toString();
          // Si la long es diferente de 8 no es fecha
          if (datestr.length !== 8 || isNaN(datestr)) {
            continue;
          }
          const anio = datestr.substr(0, 4);
          const mes = datestr.substr(4, 2);
          const dia = datestr.substr(6, 2);
          reg.mdatos[key] = new Date(anio + '-' + mes + '-' + dia + ' 00:00:00');
        }
      }
    }
  }

  public actualizaRegistrosOriginales() {
    this.lregistrosOriginales = JSON.parse(JSON.stringify(this.lregistros));
  }

  // NUEVOS ***********************************************************************************************

  /**Metodo que adiciona a lista de entity beans sin datoa a utilizar en la creacion de nuevos registros. */
  crearNuevo(seleccionaPrimereEl = true): any {
    this.crearnuevoRegistro();
    if (this.esform == null || !this.esform) {
      this.mostrarDialogoGenerico = true;
    }
  }

  crearnuevoRegistro() {
    this.limpiarMensajes();
    if (this.espkcompuesto) {
      this.registroNuevo = { 'mdatos': { 'pk': {} }, 'actualizar': false, 'idreg': 0, 'esnuevo': true, 'pk': {} };
    } else {
      this.registroNuevo = { 'mdatos': {}, 'actualizar': false, 'idreg': 0, 'esnuevo': true, 'pk': null };
    }
    if (this.esform) {
      this.formvalidado = false;
    }
    this.registro = this.clone(this.registroNuevo);
    this.registroSeleccionado = this.clone(this.registroNuevo);
    this.registro.esnuevo = true;
    if (this.registro.hasOwnProperty('idreg')) {
      this.registro.idreg = Number(Math.floor((Math.random() * 100000) + 1) + "" + Math.floor((Math.random() * 1000) + 1));
    }
  }

  crearNuevoArchivo() {
    return new Archivo();
  }

  // MANTENIMINTO *****************************************************************************************
  /**Adiciona un objeto Mantenimiento, asociado a un entity bean a grabar
   * Se puede consultar varias tablas en un solo request.
  */
  getMantenimiento(posicion: number, esmonetario = false, clasepadre: string = null, campopadre: string = null, campohijo: string = null): Mantenimiento {
    const mantenimiento = new Mantenimiento();
    mantenimiento.inicializar(this.entityBean, posicion);
    mantenimiento.esMonetario = esmonetario;
    // Actualiza campos fecha
    this.actualizaCamposFecha(this.lregistros);
    mantenimiento.completarInsUpdDel(this.lregistros, this.lregistrosOriginales, this.lregistroseliminar, clasepadre, campopadre, campohijo);
    return mantenimiento;
  }

  /** Actualiza los campos fecha desde la variable mcampos de la entidad, en los
   * registros en el campo de cada registro con formato numero
  */
  actualizaCamposFecha(listaregistros: any) {
    for (const k in listaregistros) {
      if (listaregistros.hasOwnProperty(k)) {
        // Inicializa las fecha que son representadas como numero en la variable mcampos.camposfecha
        const reg = listaregistros[k];
        for (const key in this.mcampos.camposfecha) {
          if (this.mcampos.camposfecha.hasOwnProperty(key)) {
            // Si es objeto y tiene varios keys, entonces es pk
            if (typeof this.mcampos.camposfecha[key] === 'object' && this.mcampos.camposfecha[key] != null) {
              if (Object.keys(this.mcampos.camposfecha[key]).length > 0) {
                const objetopk = this.mcampos.camposfecha[key];
                for (const j in objetopk) {
                  if (objetopk.hasOwnProperty(j)) {
                    reg['pk'][j] = this.fechaToInteger(reg.mdatos['pk'][j]);
                  }
                }
              }
            } else if (reg.mdatos[key] !== undefined) {
              // De lo contrario es un campo normal
              if (this.estaVacio(reg.mdatos[key])) {
                if (!this.camposdinamicos) {
                  reg[key] = null;
                }
              } else {
                reg[key] = this.fechaToInteger(reg.mdatos[key]);
              }
            }
          }
        }
      }
    }
  }

  /**Adiciona un objeto Mantenimiento dado un alias, asociado a un entity bean a grabar
   * Se puede consultar varias tablas en un solo request.
  */
  addMantenimientoPorAlias(alias: string, mantenimiento: Mantenimiento) {
    const dto = new DtoMantenimiento();
    dto.alias = alias;
    dto.mantenimiento = mantenimiento;
    this.lmantenimiento.push(dto);
  }

  /**Graba informacion de la transaccion */
  grabar(params?: { multiplecommit?: boolean, baseurl?: string, muestraexito?: boolean, msgexito?: string }) {
    if (this.estaVacio(params)) {
      params = { multiplecommit: true };
    }

    if (!this.validaGrabar()) {
      return;
    }
    if (this.controlGrabar(params?.multiplecommit)) {
      return;
    }

    // ARCHIVOS
    this.rqMantenimiento.mdatos.MARCHIVOSNG = this.marchivosng;

    // INICIO DOCUMENTOS TRANSACCIONES NORMALES
    if (this.componentedocs != null && this.componentedocs !== undefined) {
      if (!this.componentedocs.precommitDocumentos(this.rqMantenimiento)) {
        this.enproceso = false;
        return;
      }
      this.addMantenimientoPorAlias(this.componentedocs.alias, this.componentedocs.getMantenimiento(100));
    }
    // FIN DOCUMENTOS TRANSACCIONES NORMALES


    // BPM
    if (this.componentebpm != null && this.componentebpm !== undefined) {
      if (this.estaVacio(this.rqMantenimiento.BPMALIASREGISTRO)) {
        this.rqMantenimiento.BPMALIASREGISTRO = this.alias;
      }
      this.rqMantenimiento.idtarea = this.componentebpm.componenteprincipal.idtarea;
      this.rqMantenimiento.idflujo = this.componentebpm.componenteprincipal.idflujo;
      this.rqMantenimiento.resultadotarea = this.componentebpm.componenteprincipal.bpmresultadotarea;
      this.rqMantenimiento.comentariotarea = this.componentebpm.componenteprincipal.bpmcomentario;
      this.rqMantenimiento.bpmcactor = this.componentebpm.componenteprincipal.bpmcactor;
      this.rqMantenimiento.ejecutabpm = this.componentebpm.componenteprincipal.ejecutabpm;

      // INICIO DOCUMENTOS TRANSACCIONES BPM, USADO POR EL BEAN PRINCIPAL
      if (this.componentebpm.componentedocs != null && this.componentebpm.componentedocs !== undefined) {
        if (!this.componentebpm.componentedocs.precommitDocumentos(this.rqMantenimiento)) {
          this.enproceso = false;
          return;
        }
        this.addMantenimientoPorAlias(this.componentebpm.componentedocs.alias, this.componentebpm.componentedocs.getMantenimiento(100));
      }
      // FIN DOCUMENTOS TRANSACCIONES BPM
    }
    // FIN BPM

    this.limpiarMensajes();
    const rqMan = this.getRequestMantenimiento();
    this.appService.dtoServicios.ejecutarRestMantenimiento(rqMan, { tabindex: this.tabindex, baseurl: params?.baseurl })
      .subscribe({
        next: resp => {
          this.enproceso = false;
          let muestraexito = false;
          if (resp.cod === 'OK') {
            this.grabo = true;
            this.limpiamsgprevios = true;
            muestraexito = params?.muestraexito ?? true;
          }
          this.respuestacore = resp;
          if (this.componentehijo.postCommit) {
            this.componentehijo.postCommit(resp);
          } else {
            this.limpiamsgprevios = false;
            this.mostrarMensajeWarn('FUNCION POSTCOMMIT NO IMPLEMENTADA EN: ' + this.componentehijo.alias);
          }

          if (this.componentedocs != null && this.componentedocs !== undefined) {
            this.componentedocs.postCommit(resp);
          }
          if (this.componentebpm != null && this.componentebpm !== undefined) {
            this.componentebpm.postCommit(resp);
            if (this.componentebpm.componentedocs != null && this.componentebpm.componentedocs !== undefined) {
              this.componentebpm.componentedocs.postCommit(resp);
            }
          }

          let pTabId = this.tabid;
          // if (!this.appService.isMultiTab) {
          //   pTabId = null;
          // }
          this.appService.dtoServicios.llenarMensaje(pTabId, resp, { limpiamsg: this.limpiamsgprevios, muestraexito: muestraexito, msgexito: params?.msgexito }); // solo presenta errores.
          if (resp.cod === 'OK' && this.componentebpm != null && this.componentebpm !== undefined) {
            if (!this.estaVacio(this.componentebpm.componenteprincipal.bpmresultadotarea)) {
              this.componentebpm.bpmMostrarDialogoExito = true;
            }
            if (!this.estaVacio(resp.msgbpm)) {
              this.componentebpm.bpmMensajeFin = resp.msgbpm;
            } else {
              this.componentebpm.bpmMensajeExito = 'TAREA FINALIZADA CON ÉXITO';
            }
          }
        },
        error: error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
          this.enproceso = false;
          this.grabo = false;
        }
        // finalizacion
      });
  }

  grabarEjecutarBpm(resp) {
    if (resp.resultado === true) {
      this.componentehijo.grabar();
    }
  }

  /**
   * Metodo que realiza controles para permitir o no grabar
   */
  controlGrabar(multiplecommit: boolean = true): boolean {
    if (this.enproceso) {
      this.mostrarMensajeError('TRANSACCIÓN EN PROCESO');
      return true; // Si esta en ejecucion al core no volver a enviar el mantenimiento.
    }
    if (!multiplecommit && this.grabo) {
      this.mostrarMensajeError('TRANSACCIÓN YA APLICADA');
      return true; // Control de un solo commit
    }
    this.enproceso = true;
    return false;
  }

  /**Metodo que realiza validaciones antes de grabar*/
  validaGrabar(msg = 'NO HA REALIZADO LA VALIDACIÓN DEL FORMULARIO') {
    if (this.esform && ((this.verificaValidacionForm && !this.formvalidado) || this.editable)) {
      this.mostrarMensajeError(msg);
      return false;
    }
    return true;
  }

  /**Entrega la metadata a enviar al core para realizar mantenimientos. */
  getRequestMantenimiento() {
    const metadataMantenimiento = new Object();
    // Adiciona campos de control de mantenimiento.
    for (const i in this.rqMantenimiento) {
      if (this.rqMantenimiento.hasOwnProperty(i)) {
        metadataMantenimiento[i] = this.rqMantenimiento[i];
      }
    }

    // Adiciona metadata de entity beans que tiene dml.
    for (const i in this.lmantenimiento) {
      if (this.lmantenimiento.hasOwnProperty(i)) {
        const dto: DtoMantenimiento = this.lmantenimiento[i];
        if (dto.mantenimiento.tieneCambios()) {
          metadataMantenimiento[dto.alias] = dto.mantenimiento;
        }
      }

    }

    if (this.appService.dtoServicios.config.ismovil) {
      if (this.estaVacio(this.mod) || this.estaVacio(this.tran)) {
        this.appService.dtoServicios.mostrarAlertaMovil('Mensaje', 'Módulo y Transacción requerido');
        return null;
      }
      if (this.estaVacio(metadataMantenimiento['cmodulo'])) {
        metadataMantenimiento['cmodulo'] = this.mod;
        metadataMantenimiento['ctransaccion'] = this.tran;
      }
    }

    return metadataMantenimiento;
  }

  /**Metodo que se ejecuta luego de realiar mantenimiento del entity bean. */
  public postCommitEntityBean(resp: any, dtoext: DtoMantenimiento = null) {
    if (resp.cod !== 'OK') {
      return;
    }
    let dto: DtoMantenimiento = null;
    if (dtoext !== null) {
      dto = dtoext;
    } else {
      dto = this.getDtoMantenimiento();
    }
    if (dto === undefined) {
      return;
    }
    const registrosRespuesta = resp[dto.alias];

    const lregistrosaux = [...this.lregistros];
    dto.mantenimiento.postCommit(lregistrosaux, registrosRespuesta);
    this.lregistros = lregistrosaux;
    // actualiza datos originales con los valores cambiados.
    this.lregistrosOriginales = JSON.parse(JSON.stringify(this.lregistros), this.appService.dtoServicios.dateParser);
    this.lregistroseliminar = [];
  }

  /**Metodo que se ejecuta luego de realiar mantenimiento del entity bean. */
  public postCommitNodosArbol(resp: any, nodo: any, ncampoRegistroNodo = 'reg') {
    if (resp.cod !== 'OK') {
      return;
    }
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const nodearray = this.buscarNodo(nodo, this.lregistros[i].idreg, ncampoRegistroNodo);
        if (nodearray != null) {
          this.actualizaNodoSeleccionado(nodearray[0], this.lregistros[i], ncampoRegistroNodo);
        }
      }
    }
  }

  /**Entrega un objeto DtoMantenimiento, para el aliad de la transaccion. */
  public getDtoMantenimiento(aliasext = null): DtoMantenimiento {
    let dto: DtoMantenimiento;
    let aliasoficial = null;
    if (aliasext !== null) {
      aliasoficial = aliasext;
    } else {
      aliasoficial = this.alias;
    }
    for (const i in this.lmantenimiento) {
      if (this.lmantenimiento.hasOwnProperty(i)) {
        dto = this.lmantenimiento[i];
        if (dto.alias === aliasoficial) {
          break;
        } else {
          dto = null;
        }
      }

    }
    return dto;
  }

  /**Realiza copia del registro seleccionado para poder editar y reversar los cambios. */
  public selectRegistro(registro: any) {
    this.registroSeleccionado = registro;
    this.registro = this.clone(this.registroSeleccionado);
    this.mostrarDialogoGenerico = true;
    this.limpiarMensajes();
  }

  /**Encera mensajes. */
  public limpiarMensajes(): void {
    if (!this.acumularmensajes) {
      const msgs = [];
      let isLovTmp = this.isLov;
      if (this.estaVacio(this.isLov) || !this.isLov) {
        isLovTmp = this.isDetectarDialogoAbierto();
      }
      this.appService.dtoServicios.mostrarMensaje(this.tabid, isLovTmp, msgs);
      this.appService.dtoServicios.mostrarMensaje(this.tabid, !isLovTmp, msgs);
      this.acumularmensajes = false;
    }
  }

  /**Fija un mensaje de error. */
  public mostrarMensajeError(texto: string) {
    setTimeout(() => {
      const msgs = [];
      msgs.push({ id: uuidv4(), severity: 'error', summary: texto });
      let isLovTmp = this.isLov;
      if (this.estaVacio(this.isLov) || !this.isLov) {
        isLovTmp = this.isDetectarDialogoAbierto();
      }
      console.log('LOV: ', isLovTmp)
      this.appService.dtoServicios.mostrarMensaje(this.tabid, isLovTmp, msgs, false, this.acumularmensajes);
      if (this.appService.dtoServicios.config.ismovil) {
        // this.appService.dtoServicios.mostrarAlertaMovil('Error', texto);
      }
    }, 200);
  }

  /**Fija un mensaje tipo warning. */
  public mostrarMensajeWarn(texto: string) {
    setTimeout(() => {
      const msgs = [];
      msgs.push({ id: uuidv4(), severity: 'warn', summary: texto });
      let isLovTmp = this.isLov;
      if (this.estaVacio(this.isLov) || !this.isLov) {
        isLovTmp = this.isDetectarDialogoAbierto();
      }
      this.appService.dtoServicios.mostrarMensaje(this.tabid, isLovTmp, msgs, false, this.acumularmensajes);
      if (this.appService.dtoServicios.config.ismovil) {
        // this.appService.dtoServicios.mostrarAlertaMovil('Warn', texto);
      }
    }, 200);
  }

  /**Adiciona un mensaje informativo. */
  public mostrarMensajeInfo(texto: string) {
    setTimeout(() => {
      const msgs = [];
      msgs.push({ id: uuidv4(), severity: 'info', summary: texto });
      let isLovTmp = this.isLov;
      if (this.estaVacio(this.isLov) || !this.isLov) {
        isLovTmp = this.isDetectarDialogoAbierto();
      }
      this.appService.dtoServicios.mostrarMensaje(this.tabid, isLovTmp, msgs, false, this.acumularmensajes);
      if (this.appService.dtoServicios.config.ismovil) {
        // this.appService.dtoServicios.mostrarAlertaMovil('Info', texto);
      }
    }, 200);
  }

  /**Adiciona un mensaje de exisot. */
  public mostrarMensajeSuccess(texto: string) {
    setTimeout(() => {
      const msgs = [];
      msgs.push({ id: uuidv4(), severity: 'success', summary: texto });
      let isLovTmp = this.isLov;
      if (this.estaVacio(this.isLov) || !this.isLov) {
        isLovTmp = this.isDetectarDialogoAbierto();
      }
      this.appService.dtoServicios.mostrarMensaje(this.tabid, isLovTmp, msgs, false, this.acumularmensajes);
      if (this.appService.dtoServicios.config.ismovil) {
        // this.appService.dtoServicios.mostrarAlertaMovil('Success', texto);
      }
    }, 200);
  }

  private isDetectarDialogoAbierto() {
    let ldialogossearch = $(document).find("p-dialog .p-dialog-mask");

    if (ldialogossearch?.length === 0) {
      ldialogossearch = $(document).find(".p-dialog-mask.p-overlay-mask");
    }

    const ldialogos: HTMLElement[] = [];
    for (const dialogo of ldialogossearch) {
      if (!this.estaVacio(dialogo.firstElementChild)) {
        ldialogos.push(dialogo);
      }
    }

    let lovabierto = false;
    if (ldialogos.length > 0) {
      lovabierto = true;
    }

    for (const dialogo of ldialogos) {
      const dialogBpm = dialogo.className.includes('dialog-bpm-finaliza-tarea');
      if (dialogBpm) {
        lovabierto = false;
        break;
      }
      const dialogLoading = dialogo.className.includes('dialog-loading');
      if (dialogLoading) {
        lovabierto = false;
        break;
      }
    }
    return lovabierto;
  }

  /**Valida que el resgistro qye llega como parametros, esta en la lista de registros. */
  protected existe(registro: any): boolean {
    let existe = false;
    if (this.lregistros === undefined) {
      return false;
    }
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const reg = this.lregistros[i];
        if (reg !== undefined && reg.hasOwnProperty('idreg') && reg.idreg === registro.idreg) {
          existe = true;
          break;
        }
      }
    }
    return existe;
  }

  /**Si es true retorna 1 caso contrario retorna 0 */
  public booleanToString(valor: boolean): string {
    let opcion = '1';
    if (!valor) {
      opcion = '0';
    }
    return opcion;
  }

  /**Si el valor es 1 retorna true, caso contrario retorna false. */
  public stringToBoolean(valor: any): boolean {
    let opcion = true;
    if (valor === undefined || valor !== '1') {
      opcion = false;
    }
    return opcion;
  }

  /**Transforma una fecha entero en formato yyyyyMMdd a una fecha en formato dd-MM-yyyy */
  public integerToFormatoFecha(valor: number): string {
    if (this.estaVacio(valor)) {
      return null;
    }
    // ejemplo yyyyMMdd 20170131    31 de enero del 2017
    const anio = valor.toString().substring(0, 4);
    const mes = valor.toString().substring(4, 6);
    const dia = valor.toString().substring(6, 8);
    const fecha = dia + '-' + mes + '-' + anio;
    return fecha;
  }

  /**Transforma una fecha entero en formato yyyyyMMdd a una fecha en formato dd-MM-yyyy */
  public integerToFormatoFechaISO(valor: number): string {
    if (this.estaVacio(valor)) {
      return null;
    }
    // ejemplo yyyyMMdd 20170131    31 de enero del 2017
    const anio = valor.toString().substring(0, 4);
    const mes = valor.toString().substring(4, 6);
    const dia = valor.toString().substring(6, 8);
    const fecha = anio + '-' + mes + '-' + dia;
    return fecha;
  }

  /**Transforma una fecha entero en formato yyyyyMMdd a una fecha en formato dd-MM-yyyy */
  public integerToDate(valor: number): Date {
    if (this.estaVacio(valor)) {
      return null;
    }
    const anio = valor.toString().substring(0, 4);
    const mes = valor.toString().substring(4, 6);
    const dia = valor.toString().substring(6, 8);
    return new Date(Number(anio), (Number(mes) - 1), Number(dia));
  }

  /**Transforma una fecha en formato dd-MM-yyyy a una fecha en entero formato yyyyMMdd */
  public formatoFechaToInteger(valor: string): number {
    if (this.estaVacio(valor)) {
      return null;
    }
    // ejemplo dd-MM-yyyy 31-01-1971    31 de enero del 2017
    const anio = valor.substring(6, 10);
    const mes = valor.substring(3, 5);
    const dia = valor.substring(0, 2);
    const fecha: string = anio + mes + dia;
    return Number(fecha);
  }

  /**Transforma una fecha en formato yyyy-MM-dd a una fecha en entero formato yyyyMMdd */
  public formatoFechaISOToInteger(valor: string): number {
    if (this.estaVacio(valor)) {
      return null;
    }
    const anio = valor.substring(0, 4);
    const mes = valor.substring(5, 7);
    const dia = valor.substring(8, 10);
    const fecha: string = anio + mes + dia;
    return Number(fecha);
  }

  /**Verifica que una variable con tipo de dato basico este vacio, si es un objeto verifica
   * que los atributos esten vacios
   */
  public estaVacio(obj: any, valattr = false): boolean {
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

  fechaToInteger(fecha: Date): number {
    if (this.estaVacio(fecha)) {
      return null;
    }
    const f = fecha;
    const curr_date = f.getDate();
    const curr_month = f.getMonth() + 1;
    const curr_year = f.getFullYear();
    let monthstr = '' + curr_month;
    let daystr = '' + curr_date;
    if (curr_month < 10) { monthstr = '0' + curr_month; }
    if (curr_date < 10) { daystr = '0' + curr_date; }
    return Number(curr_year + '' + monthstr + '' + daystr);
  }

  fechaToString(fecha: Date): string {
    if (fecha == null) {
      return '';
    }
    const f = fecha;
    const curr_date = f.getDate();
    const curr_month = f.getMonth() + 1;
    const curr_year = f.getFullYear();
    let monthstr = '' + curr_month;
    let daystr = '' + curr_date;
    if (curr_month < 10) { monthstr = '0' + curr_month; }
    if (curr_date < 10) { daystr = '0' + curr_date; }
    return curr_year + '-' + monthstr + '-' + daystr;
  }

  fechaToStringFull(fecha: Date): string {
    if (fecha == null) {
      return '';
    }
    const f = fecha;
    const curr_date = f.getDate();
    const curr_month = f.getMonth() + 1;
    const curr_year = f.getFullYear();
    const curr_hours = f.getHours();
    const curr_minutes = f.getMinutes();
    const curr_seconds = f.getSeconds();

    let monthstr = '' + curr_month;
    if (curr_month < 10) { monthstr = '0' + curr_month; }

    let daystr = '' + curr_date;
    if (curr_date < 10) { daystr = '0' + curr_date; }

    let hourstr = '' + curr_hours;
    if (curr_hours < 10) { hourstr = '0' + hourstr; }

    let minutestr = '' + curr_minutes;
    if (curr_minutes < 10) { minutestr = '0' + minutestr; }

    let secondstr = '' + curr_seconds;
    if (curr_seconds < 10) { secondstr = '0' + secondstr; }

    return curr_year + '-' + monthstr + '-' + daystr + ' ' + hourstr + ':' + minutestr + ':' + secondstr;
  }

  fechaISO8601ToStringFull(fecha: string): string {
    if (fecha == null) {
      return '';
    }
    const f = new Date(fecha);
    const curr_date = f.getDate();
    const curr_month = f.getMonth() + 1;
    const curr_year = f.getFullYear();
    const curr_hours = f.getHours();
    const curr_minutes = f.getMinutes();
    const curr_seconds = f.getSeconds();

    let monthstr = '' + curr_month;
    if (curr_month < 10) { monthstr = '0' + curr_month; }

    let daystr = '' + curr_date;
    if (curr_date < 10) { daystr = '0' + curr_date; }

    let hourstr = '' + curr_hours;
    if (curr_hours < 10) { hourstr = '0' + hourstr; }

    let minutestr = '' + curr_minutes;
    if (curr_minutes < 10) { minutestr = '0' + minutestr; }

    let secondstr = '' + curr_seconds;
    if (curr_seconds < 10) { secondstr = '0' + secondstr; }

    return curr_year + '-' + monthstr + '-' + daystr + ' ' + hourstr + ':' + minutestr + ':' + secondstr;
  }

  fechaFinalDateYear(fecha: Date): Date {
    if (fecha == null) {
      return null;
    }
    const curr_year = fecha.getFullYear();
    return this.obtenerFechaFinanio(curr_year);
  }

  obtenerFechaFinanio(anio: any): Date {
    if (anio == null) {
      return null;
    }
    return new Date(anio + '-12-31 00:00:00');
  }

  descargarBytes(bytes: any, formatoexportar: string, nombreArchivo: string): void {
    const linkElement = document.createElement('a');
    try {
      let contenttype = '';
      if (formatoexportar === 'pdf') {
        contenttype = 'application/pdf';
      } else if (formatoexportar === 'xls') {
        contenttype = 'application/vnd.ms-excel';
      } else {
        contenttype = 'application/octet-stream';
      }
      // const archivo = 'data:' + contenttype + ';base64,' + bytes; // No funciona con archivoa > 1MB
      const byteCharacters = atob(bytes);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const url = window.URL.createObjectURL(new Blob([byteArray], { type: contenttype }));

      linkElement.setAttribute('href', url);
      if (formatoexportar != null) {
        linkElement.setAttribute('download', nombreArchivo + '.' + formatoexportar);
      } else {
        linkElement.setAttribute('download', nombreArchivo);
      }

      const clickEvent = new MouseEvent('click', {
        'view': window,
        'bubbles': true,
        'cancelable': false
      });
      linkElement.dispatchEvent(clickEvent);
    } catch (ex) {
      console.log(ex);
    }
  }

  buscarNodo(nodo: any, idreg: number, ncampoRegistroNodo = 'reg') {
    let nodoencontrado = null;
    if (!this.estaVacio(nodo.children)) {
      nodoencontrado = nodo.children.filter(n => n.data[ncampoRegistroNodo].idreg === idreg);
      if (!this.estaVacio(nodoencontrado)) {
        return nodoencontrado;
      } else {
        for (const i in nodo.children) {
          if (nodo.children.hasOwnProperty(i)) {
            nodoencontrado = this.buscarNodo(nodo.children[i], idreg, ncampoRegistroNodo);
            if (!this.estaVacio(nodoencontrado)) {
              return nodoencontrado;
            }
          }
        }
      }
    } else {
      return null;
    }
  }

  actualizaNodoSeleccionado(nodoSeleccionado, registro, ncampoRegistroNodo = 'reg') {
    nodoSeleccionado.data[ncampoRegistroNodo] = registro;
    if (registro.mdatos.eshoja || registro.eshoja) {
      if (!this.estaVacio(registro.mdatos.ntransaccion)) {
        nodoSeleccionado.data.nombre = registro.mdatos.ntransaccion;
      } else {
        nodoSeleccionado.data.nombre = registro.nombre;
      }
    } else if (!this.estaVacio(registro.nombre)) {
      nodoSeleccionado.data.nombre = registro.nombre;
    }
  }

  registrarEtiqueta(reg: any, lista: any, campo: string, alias: string, campolista: any = null, etiquetalista: any = null) {
    let cmapo1 = null;
    let cmapo2 = null;
    if (campo.indexOf('.') > 0) {
      const arrpks = campo.split('.');
      cmapo1 = arrpks[0];
      cmapo2 = arrpks[1];
    }

    let cmapolista1 = null;
    let cmapolista2 = null;
    if (!this.estaVacio(campolista) && campolista.indexOf('.') > 0) {
      const arrpks = campolista.split('.');
      cmapolista1 = arrpks[0];
      cmapolista2 = arrpks[1];
    }

    reg.mdatos[alias] = null;
    for (const i in lista) {
      if (lista.hasOwnProperty(i)) {
        const item = lista[i];
        let valorcampo = null;
        if (campo.indexOf('.') < 0) {
          valorcampo = reg[campo];
        } else {
          valorcampo = reg[cmapo1][cmapo2];
        }

        let valorlista = item.value;
        if (campolista !== null) {
          if (campolista.indexOf('.') < 0) {
            valorlista = item[campolista];
          } else {
            valorlista = item[cmapolista1][cmapolista2];
          }
        }

        if (valorcampo != null && valorcampo === valorlista) {
          let etiquetalista1 = null;
          let etiquetalista2 = null;
          if (!this.estaVacio(etiquetalista) && etiquetalista.indexOf('.') > 0) {
            const arrpks = etiquetalista.split('.');
            etiquetalista1 = arrpks[0];
            etiquetalista2 = arrpks[1];
          }

          let valoretiquetalista = item.label;
          if (etiquetalista !== null) {
            if (etiquetalista.indexOf('.') < 0) {
              valoretiquetalista = item[etiquetalista];
            } else {
              valoretiquetalista = item[etiquetalista1][etiquetalista2];
            }
          }
          reg.mdatos[alias] = valoretiquetalista;
          break;
        }
      }
    }
  }

  obtenerEtiqueta(valor: any, lista: any) {
    for (const i in lista) {
      if (lista.hasOwnProperty(i)) {
        const item = lista[i];
        if (item.value === valor) {
          return item.label;
        }
      }
    }
  }

  sumaTotales(lista, campo): number {
    let total = 0;
    for (const i in lista) {
      if (lista.hasOwnProperty(i)) {
        const item = lista[i];
        if (this.estaVacio(item[campo])) {
          continue;
        }
        if (!Number.isNaN(item[campo])) {
          total = total + item[campo];
        }
      }
    }
    return total;
  }

  agregarDias(date, ndias) {
    const result = new Date(date);
    result.setDate(result.getDate() + ndias);
    return result;
  }

  async recargar(confirmar = true) {
    if (confirmar) {
      if (!this.appService.dtoServicios.config.ismovil) {
        this.appService.dtoServicios.confirmationService.confirm({
          header: 'Confirmación',
          message: 'Está seguro de recargar la página?',
          icon: 'pi pi-exclamation-circle',
          rejectButtonStyleClass: 'min-w-40',
          acceptButtonStyleClass: 'min-w-40',
          acceptLabel: 'Sí',
          rejectLabel: 'No',
          acceptIcon: 'pi pi-check',
          rejectIcon: 'pi pi-times',
          // rejectButtonProps: {
          //   label: 'No',
          //   icon: 'pi pi-times',
          //   outlined: true,
          //   size: 'small'
          // },
          // acceptButtonProps: {
          //   label: 'Si',
          //   icon: 'pi pi-check',
          //   size: 'small',
          // },
          accept: () => {
            const outlets = {};
            outlets[this.tabid] = ['recargar' + '-' + this.tabid];
            this.router.navigate(['/', 'tabs', { outlets: outlets }], { skipLocationChange: this.appService.dtoServicios.skipLocationChange });
          }
        });
      } else {
        const alert = await this.appService.dtoServicios.alertCtrl.create({
          header: 'Mensaje',
          message: 'Está seguro de recargar la página?',
          buttons: [
            {
              text: 'Cancelar',
              handler: () => { }
            },
            {
              text: 'Aceptar',
              handler: async () => {
                this.router.navigate(['recargar'], { skipLocationChange: this.appService.dtoServicios.skipLocationChange });
              }
            }
          ]
        });
        await alert.present();
      }
    } else {
      const outlets = {};
      outlets[this.tabid] = ['recargar' + '-' + this.tabid];
      this.router.navigate(['/', 'tabs', { outlets: outlets }], { skipLocationChange: this.appService.dtoServicios.skipLocationChange });
    }
  }

  recargarMovil() {
    this.appService.dtoServicios.navCtrl.navigateRoot(['/recargar-movil'], { skipLocationChange: this.appService.dtoServicios.skipLocationChange });
  }

  /**
   * Para mostrar tolltips
   */
  mostrarCharToolTips() {
    Chart.pluginService.register({
      beforeDraw: (chart) => {
        if (chart.config.options.showAllTooltips) {
          // create an array of tooltips
          // we can't use the chart tooltip because there is only one tooltip per chart
          chart.pluginTooltips = [];
          chart.config.data.datasets.forEach(function (dataset, i) {
            const meta = chart.getDatasetMeta(i);
            if (!meta.hidden) { // Mostrar los que no esten escondidos
              meta.data.forEach(function (sector, j) {
                const model = dataset._meta[Object.keys(dataset._meta)[0]].data[j]._model;
                const valorY = dataset.data[j];
                let numero = 0;
                try { numero = Number(Number(valorY)); } catch (Err) { }
                if (numero > 0) {
                  chart.pluginTooltips.push(new Chart.Tooltip({
                    _chart: chart.chart,
                    _chartInstance: chart,
                    _data: chart.data,
                    _options: chart.options.tooltips,
                    _active: [sector]
                  }, chart));
                }
              });
            }
          });

          // turn off normal tooltips
          chart.options.tooltips.enabled = false;
        }
      },
      afterDraw: (chart, easing) => {
        if (chart.config.options.showAllTooltips) {
          // we don't want the permanent tooltips to animate, so don't do anything till the animation runs atleast once
          if (!chart.allTooltipsOnce) {
            if (easing !== 1) {
              return;
            }
            chart.allTooltipsOnce = true;
          }

          // turn on tooltips
          chart.options.tooltips.enabled = true;
          Chart.helpers.each(chart.pluginTooltips, function (tooltip) {
            tooltip.initialize();
            tooltip.update();
            // we don't actually need this since we are not animating tooltips
            tooltip.pivot();
            tooltip.transition(easing).draw();
          });
          chart.options.tooltips.enabled = false;
        }
      }
    });
  }

  obtenerBoolean(val) {
    if (this.estaVacio(val)) {
      return false;
    }
    const valstr = String(val);
    if (valstr === '1' || valstr === 'true') {
      return true;
    }
    return false;
  }

  obtenerListaFromObjeto(obj, sort = false, asObject = false, sortName = 'nombre') {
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

  focoById(id) {
    const item = document.getElementById(id);
    if (item !== null) {
      setTimeout(() => {
        item.focus();
      }, 100);
    }
  }

  focoByEl(el: ElementRef) {
    if (el !== null) {
      setTimeout(() => {
        try {
          el.nativeElement.focus();
        } catch (error) {
          el['target'].focus();
        }
      }, 100);
    }
  }

  focoElements(event, el: any, elprev: any) {
    if (event.keyCode === 8) {
      if (this.estaVacio(event.target.value)) {
        if (elprev !== null) {
          setTimeout(() => {
            if (!this.estaVacio(elprev.setFocus)) {
              elprev.setFocus();
            } else if (!this.estaVacio(elprev.focus)) {
              elprev.focus();
            }
          }, 0);
        }
      }
      return;
    }
    if (el !== null) {
      if (this.estaVacio(event.target.value)) {
        return;
      }
      setTimeout(() => {
        if (!this.estaVacio(el.setFocus)) {
          el.setFocus();
        } else if (!this.estaVacio(el.focus)) {
          el.focus();
        }
      }, 0);
    }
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

  actualizaPropiedadObjeto(o, s, v) {
    s = s.replace(/\[(\w+)\]/g, '.$1');
    s = s.replace(/^\./, '');
    const a = s.split('.');
    let op = null;
    let key = null;
    for (let i = 0, n = a.length; i < n; ++i) {
      const k = a[i];
      if (k in o) { op = o; key = k; o = o[k]; } else { return; }
    }
    op[key] = v;
  }

  calculaEdad(birthday) {
    const timeDiff = Math.abs(Date.now() - birthday);
    let edad = (timeDiff / (1000 * 3600 * 24)) / 365;
    edad = Number(edad.toFixed(2));

    return edad;
  }

  formatearMonedaIngreso(valor: any, item, ncampo, decimales: number = 2, separador: string = '.') {
    const a: any = String(String(valor)).split('');
    let ns = '';
    a.forEach((c: any) => {
      if (!isNaN(c)) { ns = ns + c; }
    });
    ns = Number(ns).toString();
    if (ns.length < (decimales + 1)) { ns = ('0'.repeat(decimales + 1) + ns); ns = ns.slice((decimales + 1) * -1); }
    const ans = ns.split('');
    let r = '';
    for (let i = 0; i < ans.length; i++) {
      if (i === ans.length - decimales) {
        r = r + separador + ans[i];
      } else {
        r = r + ans[i];
      }
    }
    item[ncampo] = r;
  }

  formatearMoneda(valor: any, decimales: number = 2, separador: string = '.') {
    let ns = String(valor);
    ns = this.removerExcesoSeparador(ns, 1, separador);

    if (ns.indexOf(separador) >= 0) {
      const nsarray = ns.split(separador);
      const ns1 = nsarray[0];
      const ns2 = nsarray[1];
      ns = ns1 + separador + ns2.padEnd(decimales - ns2.length, '0');

    } else {
      ns = (ns + separador) + ''.padEnd(decimales, '0');
    }
    return ns;
  }

  removerExcesoSeparador(valor, npermitidos, separador = '.') {
    let val = String(valor);
    const count = (val.match(/\./g) || []).length;
    if (count > npermitidos) {
      const re = new RegExp('\\' + separador);
      val = val.replace(re, '');
      this.removerExcesoSeparador(val, npermitidos, separador);
    }
    return val;
  }

  toogleTipoPwd() {
    this.inputPwdVisible = this.inputPwdVisible === 'password' ? 'text' : 'password';
  }

  cambioFechaIniFin(nfini, nffin, esinicial) {
    setTimeout(() => {
      const fini = this.obtienePropiedadObjeto(this.componentehijo, nfini);
      const ffin = this.obtienePropiedadObjeto(this.componentehijo, nffin);

      if (fini !== null && ffin !== null) {
        if (fini.getTime() > ffin.getTime()) {
          if (esinicial) {
            this.actualizaPropiedadObjeto(this.componentehijo, nffin, this.obtienePropiedadObjeto(this.componentehijo, nfini));
          } else {
            this.actualizaPropiedadObjeto(this.componentehijo, nfini, this.obtienePropiedadObjeto(this.componentehijo, nffin));
          }
        }
      }
    }, 200);
  }

  /**
   * Retorma el valor de parametro
   * @param contenedor Nombre del contenedor de parametro ej: 'pCartera, pVista, pFelectronica'
   * @param codigo
   */
  obtenerParam(contenedor, codigo) {
    if (this.estaVacio(this.appService.dtoServicios.mradicacion[contenedor])) {
      this.appService.mensajeAlerta('Parámetros ' + contenedor + ' DEFINIDOS');
    }
    const p = this.appService.dtoServicios.mradicacion[contenedor][codigo];
    if (this.estaVacio(p)) {
      this.appService.mensajeAlerta('Código de parámetro: [' + codigo + ' NO DEFINIDO');
    }
    return p;
  }

  resetearAccordion() {
    setTimeout(() => {
      this.accordionState = false;
    });
  }

  activarAccordion() {
    setTimeout(() => {
      this.accordionState = true;
    });
  }

  activarfocus() {
    this.activefocus = false;
    setTimeout(() => {
      this.activefocus = true;
    }, 5);
  }

}

export class Archivo {
  codigo: number | null = null;
  nombre = '';
  archivobytes: any = null;
  extension: string | null = null;
  tamanio: number | null = null;
  tamaniomin: number | null = null;
  anchomin: number | null = null;
  altomin: number | null = null;
}
