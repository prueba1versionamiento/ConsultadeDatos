import { Component, OnInit, AfterViewInit, ViewChild, Output, EventEmitter, Input } from '@angular/core';
import { NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import { SubirDocsRequisitoComponent } from '@cima/modulos/documentos/util/docstbpmrequisitos/utilDocsRequisitos/componentes/subirdocsrequisito.component';
import { VerificarInformacionJuridicasComponent } from '@cima/modulos/personas/verificarinformacionjuridicas/componentes/verificarInformacionJuridicas.component';
import { VerificarInformacionNaturalesComponent } from '@cima/modulos/personas/verificarinformacionnaturales/componentes/verificarInformacionNaturales.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { environment } from 'src/environments/environment';
import { v4 as uuidv4 } from 'uuid';
import { SharedModule } from '@cima/util/shared/shared.module';
import { VerificarInformacionNaturalesModule } from '@cima/modulos/personas/verificarinformacionnaturales/verificarInformacionNaturales.module';
import { VerificarInformacionJuridicasModule } from '@cima/modulos/personas/verificarinformacionjuridicas/verificarInformacionJuridicas.module';
import { UtilDocsRequisitoModule } from '@cima/modulos/documentos/util/docstbpmrequisitos/utilDocsRequisitos/utilDocsRequisito.module';


@Component({
  selector: 'app-personas-verificacion',
  templateUrl: '_personasVerificacion.html',
  standalone: true,
  imports: [SharedModule, VerificarInformacionNaturalesModule, VerificarInformacionJuridicasModule, UtilDocsRequisitoModule],
})
export class PersonasVerificacionComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild("verificarInformacionNatural", { static: false })
  verificarInformacionNatural: VerificarInformacionNaturalesComponent;

  @ViewChild("verificarInformacionJuridicas", { static: false })
  verificarInformacionJuridicas: VerificarInformacionJuridicasComponent;

  @ViewChild(SubirDocsRequisitoComponent, { static: true })
  subirDocsRequisitoComponent: SubirDocsRequisitoComponent;

  @Input() mostrarModificar: boolean = false;

  @Input() mostrarTodo: boolean = false;

  @Input() mostrarVisualizar: boolean = false;

  mostrainformacion: boolean = false;

  personasValidadas: { validado: boolean | null, relacion: String, lregistros: any[] }[] = [];
  msgsError: any[] = [];

  informacionGeneral: any[] = [];

  diccionariotitulos: { [key: number]: string } = {};

  lnivelinfo: SelectItem[] = [];
  mapNivelInformacion = new Map<number, any>();
  tramiteTareaCdocumentos: Map<number, any> = new Map();
  cpersonaselect: any;

  @Output() personaVerificacionEmit = new EventEmitter<{ longitud: number, personasValidadas: any[], relaciones: any, diccionariotitulos: any }>();

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'PERSONASVINCULACION', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);

  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    // No existe para la consulta de persona verificacion
  }

  actualizar() {
    // No existe para la consulta de persona verificacion
  }

  eliminar() {
    // No existe para la consulta de persona verificacion
  }

  cancelar() {
    // No existe para la consulta de persona verificacion
  }

  public selectRegistro(registro: any) {
    // No existe para la consulta de persona verificacion
  }

  // Inicia CONSULTA *********************
  consultar() {
    if (this.mcampos.csolicitud === 0 || this.estaVacio(this.mcampos.csolicitud)
      || this.mcampos.cpersona === 0 || this.estaVacio(this.mcampos.cpersona)) {
      return;
    }
    this.rqConsulta.mdatos.csolicitud = this.mcampos.csolicitud;
    this.rqConsulta.mdatos.cpersona = this.mcampos.cpersona;
    this.rqConsulta.mdatos.CODIGOCONSULTA = 'SOLICITUDPERSONASVINCULACION';
    const consulta = super.crearConsulta(this.entityBean, 'Y', '', this.mfiltros, this.mfiltrosesp);
    this.addConsulta(consulta);
    super.consultar({ baseurl: environment.ZIMA_TRAMITES_API });
  }

  consultarAnterior() {
  }

  consultarSiguiente() {
  }

  public fijarFiltrosConsulta() {
    // No existe para la consulta de persona verificacion
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    if (!this.estaVacio(resp?.PERSONASVINCULACION)) {
      super.postQueryEntityBean(resp);
      //La primera vez para que haya registros
      this.personaVerificacionEmit.emit({
        longitud: resp.PERSONASVINCULACION.length,
        personasValidadas: [],
        relaciones: this.obtenerlistarelacion(),
        diccionariotitulos: this.diccionariotitulos
      });

    }

  }
  // Fin CONSULTA *********************

  // Inicia CONSULTA VATALOGOS *********************
  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consultanivelinfo = super.crearConsulta('TbpmNivelInformacion', 'Y', 't.pk', {}, {}, {});
    consultanivelinfo.cantidad = 10;
    this.addConsultaCatalogos('NIVELINFO', consultanivelinfo, this.lnivelinfo, super.llenaListaCatalogo, 'pk');

    this.ejecutarConsultaCatalogos();
  }

  consultaRequisitos() {
    this.encerarConsultaCatalogos();
    let condiciontarea = `in (select s.pk from TbpmRequisitosTareaParam s where s.crequisito in (${this.mcampos.stringrequisitos}))`;
    const tareaRequisito = super.crearConsulta('TbpmTareaRequisitos', 'Y', 't.pk', { idtramite: this.mcampos.idtramite, cpersona: this.cpersonaselect }, { crequisitotarea: condiciontarea }, {});
    tareaRequisito.addSubqueryPorSentencia('select r.pk from TbpmRequisitos r, TbpmRequisitosTareaParam p where t.crequisitotarea = p.pk and r.pk = p.crequisito', 'ncrequisito');
    tareaRequisito.cantidad = 100;
    this.addConsultaCatalogos('TAREAREQUISITO', tareaRequisito, null, null, 'pk');

    let condiciontramite = `in (select s.pk from TbpmRequisitosTramiteParam s where s.crequisito in (${this.mcampos.stringrequisitos}))`;
    const tramiteRequisito = super.crearConsulta('TbpmTramiteRequisitos', 'Y', 't.pk', { idtramite: this.mcampos.idtramite, cpersona: this.cpersonaselect }, { crequisitotramite: condiciontramite }, {});
    tramiteRequisito.addSubqueryPorSentencia('select r.pk from TbpmRequisitos r, TbpmRequisitosTramiteParam p where t.crequisitotramite = p.pk and r.pk = p.crequisito', 'ncrequisito');
    tramiteRequisito.cantidad = 100;
    this.addConsultaCatalogos('TRAMITEREQUISITO', tramiteRequisito, null, null, 'pk');

    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos(resp) {
    this.tramiteTareaCdocumentos = new Map();
    if (resp.NIVELINFO) {
      // Iterar sobre la lista y construir el diccionario
      this.lnivelinfo.forEach((item: any) => this.diccionariotitulos[item.value] = item.label);

      this.mcampos.stringrequisitos = resp.NIVELINFO
        .filter((element: any) => element.crequisito != null)
        .map((element: any) => `${element.crequisito}`)
        .join(', ');

      this.mapNivelInformacion = new Map(resp.NIVELINFO.map(element => [element.pk, element]));
    }

    if (resp.TAREAREQUISITO) {
      resp.TAREAREQUISITO
        .filter((element: any) => element.cdocumento !== null)
        .forEach((element: any) => {
          this.tramiteTareaCdocumentos.set(element.mdatos.ncrequisito, element);
        });
    }

    if (resp.TRAMITEREQUISITO) {
      resp.TRAMITEREQUISITO
        .filter((element: any) => element.cdocumento !== null)
        .forEach((element: any) => {
          this.tramiteTareaCdocumentos.set(element.mdatos.ncrequisito, element);
        });
    }
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.rqMantenimiento.CODMODULOORIGEN = this.mod;
    this.rqMantenimiento.CODTRANSACCIONORIGEN = 111;
    //ORIGINALES
    this.rqMantenimiento.cmodulo = this.mod;
    this.rqMantenimiento.ctransaccion = 111;
    this.rqMantenimiento.linformacionverificado = this.informacionGeneral;

    //this.crearDtoMantenimiento();
    super.grabar({ baseurl: environment.ZIMA_TRAMITES_API });
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    // No existe para la consulta de persona verificacion
    if (resp.cod === 'OK') {
      this.mostrainformacion = false;
    } else {
      this.msgsError = [];
      this.msgsError.push({ id: uuidv4(), severity: 'error', summary: resp.msgusu });
    }
  }


  abrirdialoginformacion(reg: any, index: number) {
    if (this.tran === 450 && this.mod === 7) {
      this.cpersonaselect = reg.cpersona;
      this.consultaRequisitos();
    }
    if (reg.cpersona === 0 || this.estaVacio(reg.cpersona)) {
      this.mostrarMensajeError('PERSONA REQUERIDA');
      return;
    }

    this.mcampos.tipoPersona = reg.tipodepersona;

    if (reg.tipodepersona === 'N') {
      //Se llama a la consulta del componente una vez traido la consulta de la entidad
      setTimeout(() => {
        this.verificarInformacionNatural.linfovalidado = Array(5).fill(null).map(() => ({
          cpersona: null,
          cnivel: null,
          idtramite: null,
          ctipotarea: null,
          verificado: null,
          mensaje: null
        }));
        this.verificarInformacionNatural.mcampos.cpersona = reg.cpersona;
        this.verificarInformacionNatural.mcampos.npersona = reg.nombre;
        this.verificarInformacionNatural.mcampos.idtramite = this.mcampos.idtramite;
        this.verificarInformacionNatural.mcampos.ctipotarea = this.mcampos.ctipotarea;
        this.verificarInformacionNatural.consultarCatalogos();
        this.mostrainformacion = true;
        this.mcampos.indicePersona = index;
        this.personasValidadas[index] = { validado: null, relacion: reg.relacion, lregistros: [] };
        if (this.mod === 7 && this.tran === 452) {
          this.verificarInformacionNatural.soloVisualizar = true;
        }
      }, 500);
    }
    if (reg.tipodepersona === 'J') {
      setTimeout(() => {
        this.verificarInformacionJuridicas.linfovalidado = Array(4).fill(null).map(() => ({
          cpersona: null,
          cnivel: null,
          idtramite: null,
          ctipotarea: null,
          verificado: null
        }));
        this.verificarInformacionJuridicas.mcampos.cpersona = reg.cpersona;
        this.verificarInformacionJuridicas.mcampos.npersona = reg.nombre;
        this.verificarInformacionJuridicas.mcampos.idtramite = this.mcampos.idtramite;
        this.verificarInformacionJuridicas.mcampos.ctipotarea = this.mcampos.ctipotarea;
        this.verificarInformacionJuridicas.consultarCatalogos();
        this.mostrainformacion = true;
        this.mcampos.indicePersona = index;
        this.personasValidadas[index] = { validado: null, relacion: reg.relacion, lregistros: [] };
        if (this.mod === 7 && this.tran === 452) {
          this.verificarInformacionJuridicas.soloVisualizar = true;
        }
      }, 500);
    }

  }

  fijarValidacionPersona(event: any) {
    //this.lregistros.add();
    this.personasValidadas[this.mcampos.indicePersona].validado = event.validado;
    this.personasValidadas[this.mcampos.indicePersona].lregistros = event.lregistros;
    //Se reemplaza los lregistros con la informacion validada
    const lregistros = event.lregistros.filter((reg: any) => !this.estaVacio(reg.cnivel));
    //Ahora se saca agrega a una lista general que contendra toda la info y siempre se reempleza la inforamcion
    this.informacionGeneral = [];
    this.informacionGeneral = lregistros;
  }

  validar() {
    if (this.mod === 7 && this.tran === 452) {
      this.mostrainformacion = false;
      return;
    }
    this.msgsError = [];
    if (this.personasValidadas[this.mcampos.indicePersona].validado == null) {
      this.msgsError.push({
        id: uuidv4(), severity: 'error', summary: 'DEBE VALIDAR LA INFORMACIÓN DE LA PERSONA'
      });
      return;
    }

    //Se realiza la llamada al guardado por cada registro que se valide 
    this.grabar();

  }

  modificarinformacion(reg: any) {
    if (reg.cpersona === 0 || this.estaVacio(reg.cpersona)) {
      this.mostrarMensajeError('PERSONA REQUERIDA');
      return;
    }

    if (this.estaVacio(reg.tipodepersona)) {
      this.mostrarMensajeError('TIPO DE PERSONA NO ENVIADO');
      return;
    }

    const queryParams = { cpersona: reg.cpersona, npersona: reg.nombre };

    if (reg.tipodepersona === 'N') {
      this.appService.cargarPagina('3-8', queryParams);
    } else {
      this.appService.cargarPagina('3-10', queryParams);
    }
  }

  esconderVerificacion() {
    const verificado = this.personasValidadas[this.mcampos.indicePersona].validado;
    this.lregistros[this.mcampos.indicePersona].verificado = verificado;
    //Emitimos el resultado de la validacion al momento de finalizar
    this.personaVerificacionEmit.emit({
      longitud: this.lregistros.length,
      personasValidadas: this.personasValidadas,
      relaciones: this.obtenerlistarelacion(),
      diccionariotitulos: this.diccionariotitulos
    });
    this.mostrainformacion = false;
  }

  //Metodo para realizar un cotego de los tipos de persona que tiene la lista pa la validacion
  obtenerlistarelacion() {
    let cuentas = {};
    // Recorrer la lista de datos
    this.lregistros.forEach(function (item) {
      var relacion = item.relacion;
      // Si la relación ya está en las cuentas, aumentar su contador, de lo contrario, inicializarlo en 1
      cuentas[relacion] = (cuentas[relacion] || 0) + 1;
    });

    return cuentas;
  }


  public cargararchivo(event: any) {
    let indextab = event.indextab;
    let obj = this.mapNivelInformacion.get(indextab)
    let infRequisito = this.tramiteTareaCdocumentos.get(obj.crequisito);

    if (this.estaVacio(infRequisito)) {
      this.subirDocsRequisitoComponent.ocultarpanel = true;
      if (this.verificarInformacionNatural) {
        this.verificarInformacionNatural.scrollPanelHeight = '75vh';
      }

      if (this.verificarInformacionJuridicas) {
        this.verificarInformacionJuridicas.scrollPanelHeight = '75vh';
      }

      return;
    }
    infRequisito.mdatos.nxPathLocation = "";
    this.subirDocsRequisitoComponent.tbpmRequisitoItem = infRequisito;
    this.subirDocsRequisitoComponent.ocultarpanel = false;
    this.subirDocsRequisitoComponent.cargarDocumento(this.cpersonaselect);
  }

}
