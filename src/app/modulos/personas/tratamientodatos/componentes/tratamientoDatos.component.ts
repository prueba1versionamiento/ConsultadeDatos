import { Component, OnInit, AfterViewInit, ViewChild, Input, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../../personas/lov/personas/componentes/lov.personas.component';
import { DocsTramitesComponent } from '@cima/modulos/documentos/util/docstramites/componentes/docsTramites.component';
import { Message } from '@cima/libreria/Message';
import { v4 as uuidv4 } from 'uuid';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { DocsTramitesModule } from '@cima/modulos/documentos/util/docstramites/docsTramites.module';

@Component({
  selector: 'app-tratamientoDatos',
  templateUrl: 'tratamientoDatos.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent, JasperModule, DocsTramitesModule]
})
export class TratamientoDatosComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('lovpersona', { static: false })
  private lovPersonas: LovPersonasComponent;

  @ViewChild(DocsTramitesComponent, { static: false })
  public tratdatos: DocsTramitesComponent;

  @Input()
  dTratamientoDatos: any;

  @Output()
  cerrarDialogo = new EventEmitter();

  @Output()
  mostrarReporteAutomaticamente = new EventEmitter();

  @Output()
  resultadoTratamientoDatos = new EventEmitter<any>();

  resultadoTratamientoDatosPostCommit: any = {
    respuesta: ''
  };

  public esnatural: boolean = false;
  msgs: Message[];
  public mostrarConsentimiento = false;
  public mostrarReporte = false;
  public mostrarLov = false;
  public codigoTratamientoDatos = 'AUTORIZACION_TRATAMIENTO_DATOS';
  public codigoCompartirEntidad = 'AUTORIZACION_COMPARTIR_ENTIDAD';
  public codigoDatosBiometricos = 'AUTORIZACION_DATOS_BIOMETRICOS';
  autorizacionCE: string;
  autorizacionTD: string;
  autorizacionDB: string;
  public valorAfirmativo = true;
  public cstatus = 1;
  public esNuevoRegistro = false;

  public digitalizarDocumentos: boolean = false;
  public cpersonaselect: any = null;
  infoSocio: any = {
    nombre: '',
    identificacion: ''
  };

  //PARAMETRO QUE INDICA EL PORCENTAJE DE COMPRESION DEL PDF
  porcentajeCompresion: string = null;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TperTratamientoDatos', 'TPERTRAMIENTODATOS', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);
    if (this.estaVacio(this.dTratamientoDatos)) {
      this.mostrarConsentimiento = false;
      this.mostrarLov = true;
    } else {
      this.mostrarLov = false;
      this.fijarLovPersonaSelecllamadoDeOtroComponente(this.dTratamientoDatos);
    }
  }

  ngAfterViewInit() {
    this.consultarCatalogos();
  }

  crearNuevo() {
    if (!super.validaFiltrosRequeridos()) {
      return;
    }
    super.crearNuevo();
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    if (this.mfiltros.pk_cpersona !== undefined) {
      this.registro.pk.cpersona = this.mfiltros.pk_cpersona;
    }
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
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  // Crea las consultas para la entidad y los parametros de tratamiento de datos
  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cpersona', this.mfiltros, this.mfiltrosesp);
    this.addConsulta(consulta);

    const mfiltroparametrosTratamientoDatos = {};
    mfiltroparametrosTratamientoDatos['pk.codigo'] = this.codigoTratamientoDatos;
    const consultaParamTratamientoDatos = super.crearConsulta('TgenParametros', 'N', 't.pk', mfiltroparametrosTratamientoDatos, null);
    this.addConsultaPorAlias('TRATAMIENTODATOS', consultaParamTratamientoDatos);

    const mfiltroparametrosCompartirEntidad = {};
    mfiltroparametrosCompartirEntidad['pk.codigo'] = this.codigoCompartirEntidad;
    const consultaParamCompartirEntidad = super.crearConsulta('TgenParametros', 'N', 't.pk', mfiltroparametrosCompartirEntidad, null);
    this.addConsultaPorAlias('COMPARTIRENTIDAD', consultaParamCompartirEntidad);

    const mfiltroparametrosDatosBiometricos = {};
    mfiltroparametrosDatosBiometricos['pk.codigo'] = this.codigoDatosBiometricos;
    const consultaParamDatosBiometricos = super.crearConsulta('TgenParametros', 'N', 't.pk', mfiltroparametrosDatosBiometricos, null);
    this.addConsultaPorAlias('DATOSBIOMETRICOS', consultaParamDatosBiometricos);
    return consulta;
  }

  public fijarFiltrosConsulta() {
    this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    if (resp.cod == 'OK') {
      if (resp.TRATAMIENTODATOS != undefined && resp.TRATAMIENTODATOS != null) {
        this.autorizacionTD = resp.TRATAMIENTODATOS.texto;
      }

      if (resp.COMPARTIRENTIDAD != undefined && resp.COMPARTIRENTIDAD != null) {
        this.autorizacionCE = resp.COMPARTIRENTIDAD.texto;
      }

      if (resp.DATOSBIOMETRICOS != undefined && resp.DATOSBIOMETRICOS != null) {
        this.autorizacionDB = resp.DATOSBIOMETRICOS.texto;
      }

      if (resp.TPERTRAMIENTODATOS != undefined && resp.TPERTRAMIENTODATOS != null && resp.TPERTRAMIENTODATOS.length != 0) {
        if (this.estaVacio(resp.TPERTRAMIENTODATOS[0].fvisualizaciondialogopd)) {
          this.mostrarConsentimiento = true;
          this.mostrarReporte = false;
        } else if (resp.TPERTRAMIENTODATOS[0].esconsentimientobiometria != null) {
          this.mostrarConsentimiento = true;
          this.mostrarReporte = true;
        } else {
          this.mostrarConsentimiento = true;
          this.mostrarReporte = false;
        }
      } else {
        this.mostrarConsentimiento = true;
        this.mostrarReporte = false;
        this.esNuevoRegistro = true;
      }
      this.almacenarRespuestasOriginales();
    }
  }

  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    let respuesta = false;
    this.lmantenimiento = [];
    this.limpiarMensajes();
    if (!this.grabo) {
      this.mcampos.fechaTratamientoDatos = this.estaVacio(this.registro.fmodificacion) ? this.registro.fingreso : this.registro.fmodificacion;
      const fechaTratamientoInteger = this.fechaToInteger(new Date(Number(this.mcampos.fechaTratamientoDatos)));
      if (this.fechaactualinteger === fechaTratamientoInteger) {
        if (!this.respuestasTratamientoDatosCambiaron()) {
          this.mostrarMensajeError("SIN CAMBIOS DETECTADOS. ACTUALIZACIÓN NO PERMITIDA");
          return;
        }
      }
      if (this.estaVacio(this.mfiltros.pk_cpersona)) {
        return this.mostrarMensajeError("INGRESE PERSONA QUE SE VA AUTORIZAR.");
      }
      if (this.estaVacio(this.registro.esconsentimientopromocion)) {
        return this.mostrarMensajeError("SELECCIONE SI/NO PARA AUTORIZAR TRATAMIENDO DE DATOS.");
      }
      if (this.estaVacio(this.registro.esconsentimientocompartir)) {
        return this.mostrarMensajeError("SELECCIONE SI/NO PARA AUTORIZAR COMPARTIR SU INFORMACIÓN  A OTRAS ENTIDADES.");
      }
      if (this.estaVacio(this.registro.esconsentimientobiometria)) {
        return this.mostrarMensajeError("SELECCIONE SI/NO PARA AUTORIZAR ACCESO AL USO DE DATOS BIOMÉTRICOS PARA IDENTIFICACIÓN DEL SOCIO.");
      }
      this.crearDtoMantenimiento();
      this.rqMantenimiento.cmodulo = 3;
      this.rqMantenimiento.ctransaccion = 68;
      super.grabar();
      if (!this.estaVacio(this.dTratamientoDatos)) {
        respuesta = true;
        this.resultadoTratamientoDatosPostCommit = {
          respuesta: respuesta
        }
        this.cerrarDialogo.emit();
        this.mostrarReporteAutomaticamente.emit();
        this.resultadoTratamientoDatos.emit(this.resultadoTratamientoDatosPostCommit);
      }
    } else {
      this.mostrarMensajeError("TRANSACCIÓN YA APLICADA");
    }
  }

  public crearDtoMantenimiento() {
    if (this.registro.esconsentimientopromocion === this.valorAfirmativo) {
      this.registro.fconsentimientopromocion = new Date().getTime();
    }
    if (this.registro.esconsentimientocompartir === this.valorAfirmativo) {
      this.registro.fconsentimientocompartir = new Date().getTime();
    }
    if (this.registro.esconsentimientobiometria === this.valorAfirmativo) {
      this.registro.fconsentimientobiometria = new Date().getTime();
    }
    if (this.esNuevoRegistro) {
      this.registro.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
    } else {
      this.registro.csucursalmodpd = this.appService.dtoServicios.mradicacion.csucursal;
      this.registro.cusuariomodificacion = this.appService.dtoServicios.mradicacion.cusuario;
    }
    this.registro.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
    this.registro.fvisualizaciondialogopd = new Date().getTime();
    this.registro.cstatus = this.cstatus;
    this.registro.ccanal = this.appService.dtoServicios.mradicacion.ccanal;
    this.registro.ctransaccion = this.tran;
    this.registro.cmodulo = this.mod;

    const mantenimiento = super.getMantenimiento(1);

    if (this.lregistros.length === 0) {
      this.registro.ccargousuarioing = this.appService.dtoServicios.mradicacion['ccar'];
      this.registro.careausuarioing = this.appService.dtoServicios.mradicacion['ca'];
      mantenimiento.ins = [this.registro];
    } else {
      this.registro.actualizar = true
      this.registro.esnuevo = false
      this.registro.ccargousuariomod = this.appService.dtoServicios.mradicacion['ccar'];
      this.registro.careausuariomod = this.appService.dtoServicios.mradicacion['ca'];
      mantenimiento.upd = [this.registro];
    }

    super.addMantenimientoPorAlias(this.alias, mantenimiento);

  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
    if (resp.cod == 'OK') {
      this.mostrarReporte = true;
    }
  }
  // Fin MANTENIMIENTO *********************

  /**Muestra lov de personas */
  mostrarLovPersona(): void {
    this.lovPersonas.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovPersonaSelec(reg: any): void {
    this.cpersonaselect = null;
    if (reg.registro !== undefined) {
      this.esnatural = (reg.registro.tp === 'N');
      if (!this.esnatural) {
        this.mostrarMensajeWarn("NO SE PUEDE AUTORIZAR EL TRATAMIENTO DE DATOS PARA PERSONAS JURIDICAS");
      }
      this.mfiltros.pk_cpersona = reg.registro.cpersona;
      this.mcampos.npersona = reg.registro.nombre;
      this.mcampos.identificacion = reg.registro.identificacion;
      this.consultar();
      this.infoSocio = {
        nombre: this.mcampos.npersona,
        identificacion: this.mcampos.identificacion
      };

      setTimeout(() => {
        this.cpersonaselect = this.mfiltros.pk_cpersona;
      }, 10);
    }
  }

  /**Retorno de lov de personas llamado desde el dialogo. */
  fijarLovPersonaSelecllamadoDeOtroComponente(reg: any): void {
    this.cpersonaselect = null;
    if (reg !== undefined) {
      this.mfiltros.pk_cpersona = reg.cpersona;
      this.consultar();
      this.infoSocio = {
        nombre: reg.nombre,
        identificacion: reg.identificacion
      };

      setTimeout(() => {
        this.cpersonaselect = this.mfiltros.pk_cpersona;
      }, 10);
    }
  }

  /**Retorno de lov de personas vinculadas */
  fijarLovPersonaVinculadaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      if (reg.registro.tp != undefined && reg.registro.tp == "J") {
        this.msgs = [{ id: uuidv4(), severity: 'error', summary: 'PERSONA JURÍDICA NO SE PUEDE VINCULAR' }];
        return;
      }
      this.registro.pk.cpersonavinculada = reg.registro.cpersona;
      this.registro.mdatos.npersonavinculada = reg.registro.nombre;

    }
  }

  descargarNuevoReporteTratamientoDeDatos() {

    this.tratdatos.cpersona = this.mfiltros.pk_cpersona;
    this.tratdatos.mcampos.idrelacionado = String(this.mfiltros.pk_cpersona);

    this.tratdatos.mcampos.nombreReporteJasper = '3/consentimiento_proteccion_datospersonales.jasper';
    this.tratdatos.mcampos.nombreArchivo = 'CONSENTIMIENTO_PROTECCION_DATOS_PERSONALES_' + this.mfiltros.pk_cpersona;

    // Enceramos los parametros
    this.tratdatos.mcampos.parametros = {};
    this.tratdatos.mcampos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
    this.tratdatos.mcampos.parametros.cpersona = this.mfiltros.pk_cpersona + '|long';
    this.tratdatos.mcampos.parametros.ccompania = this.appService.dtoServicios.mradicacion.ccompania;

    //Parametro para no ejecutar firma de documento
    this.tratdatos.mcampos.firma = 'false';

    //Para presemtar la firma en docuemtnos compartidos por naturales y juridicos
    this.tratdatos.mcampos.parametros.firmaJuridica = true;

    //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
    this.tratdatos.mcampos.rutas = this.inicializarRutas();

    this.tratdatos.ejecutarFirma();

  }

  inicializarRutas() {
    return {
      sucursal: String(this.appService.dtoServicios.mradicacion.csucursal),
      identificacion: String(this.mcampos.identificacion)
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

  almacenarRespuestasOriginales() {
    this.mcampos.esconsentimientopromocion = this.registro.esconsentimientopromocion;
    this.mcampos.esconsentimientocompartir = this.registro.esconsentimientocompartir;
    this.mcampos.esconsentimientobiometria = this.registro.esconsentimientobiometria;
  }

  respuestasTratamientoDatosCambiaron(): boolean {
    return (
      this.mcampos.esconsentimientopromocion !== this.registro.esconsentimientopromocion ||
      this.mcampos.esconsentimientocompartir !== this.registro.esconsentimientocompartir ||
      this.mcampos.esconsentimientobiometria !== this.registro.esconsentimientobiometria
    );
  }

}
