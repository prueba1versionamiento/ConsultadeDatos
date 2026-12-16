import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { SelectItem } from 'primeng/api';
import { NgxSpinnerService } from "ngx-spinner";
import { DocsTransaccionComponent } from '@cima/modulos/documentos/util/docstransaccion/componentes/docsTransaccion.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { NgForm } from '@angular/forms';
import { environment } from 'src/environments/environment';
import { ConsultaOperacionComponent } from '@cima/modulos/cartera/consultas/consultaoperacion/componentes/consultaOperacion.component';
import { ConsolidadoComponent } from '@cima/modulos/personas/posicioncons/submodulos/consolidado/componentes/_consolidado.component';
import { Message } from '@cima/libreria/Message';
import { v4 as uuidv4 } from 'uuid';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { DocsTransaccionModule } from '@cima/modulos/documentos/util/docstransaccion/docsTransaccion.module';
import { ChipModule } from 'primeng/chip';

@Component({
  selector: 'app-segundanotificacioncredito-respagencia',
  templateUrl: './segundanotificacioncreditorespagencia.component.html',
  standalone: true,
  imports: [
    SharedModule,
    JasperModule,
    DocsTransaccionModule,
    LovUsuariosComponent,
    ConsultaOperacionComponent,
    ConsolidadoComponent,
    ChipModule
  ]
})
export class SegundaNotificacionCreditoRespAgenciaComponent extends BaseComponent implements OnInit, AfterViewInit {
  msgserror: Message[];
  public ltipovinculacion: SelectItem[] = [{ label: '...', value: null }];
  public lmodosdepago: SelectItem[] = [{ label: '...', value: null }];
  public lresultadocobranza: SelectItem[] = [{ label: '...', value: null }];
  public lmotivosatraso: SelectItem[] = [{ label: '...', value: null }];
  public ldificultades: SelectItem[] = [{ label: '...', value: null }];
  public leventospersonales: SelectItem[] = [{ label: '...', value: null }];
  public lgestionfinanciera: SelectItem[] = [{ label: '...', value: null }];
  public lproblemasoperativos: SelectItem[] = [{ label: '...', value: null }];
  public minDate: Date | undefined;
  public maxDate: Date | undefined;
  public esCampoRequerido = true;
  private CCATALOGODOCUMENTO = "401";
  private CCATDETALLEDOCUMENTO = 11;
  public visibleCampos = false;
  public visibleCamposMotivo = false;
  public mostrarDialogoReporte = false;
  public muestracobranza = true;
  public subirArchivo = false;
  filterIdentificacion = '';
  filterOperacion = '';
  filterNombre = '';
  lregistrosaux = [];
  diaLimiteNotificacion = 28;
  rangoMaximoDias2Notificacion = 45;
  columnaParaOrdenar = '';
  ordenAscendente = null;
  C_DETALLE_PRIMERA_NOTIFICACION_CREDITO: String = '14';
  C_DETALLE_SEGUNDA_NOTIFICACION_CREDITO: String = '17';
  public esUsuarioApoyo = false;
  public datosApoyo: any;
  public lOpciones: SelectItem<any>[];
  public labelMotivoAtraso: any;
  public visibleCamposSubMotivo: boolean;
  public nombreCatalogo: any;
  public habilitarWhatsapp: boolean = false;
  public habilitarEmail: boolean = false;
  public messageWhatsappNotificacion = '';
  public rutaURLWhatsapp = '';
  public prefijo_telefono_base = '+593';

  @ViewChild(ConsultaOperacionComponent, { static: true })
  opeCar: ConsultaOperacionComponent;

  @ViewChild(ConsolidadoComponent, { static: true })
  opeVis: ConsolidadoComponent;

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('1_notificacion_repo', { static: false })
  public jasper: JasperComponent;

  @ViewChild(DocsTransaccionComponent, { static: true })
  docsportransaccion: DocsTransaccionComponent;

  @ViewChild(LovUsuariosComponent, { static: false })
  private lovUsuarios: LovUsuariosComponent;

  constructor(router: Router, appService: AppService, private spinner: NgxSpinnerService) {
    super(router, appService, 'ABSTRACT', 'SEGUNDANOTIFICACIONCREDITO', false);
  }


  ngOnInit(): void {
    this.componentehijo = this;
    super.init(this.formFiltros);
    this.spinner.show();
    if (this.tran === 1026) {
      this.consultarApoyo();
    }
    this.consultarCatalogos();
    this.minDate = new Date();
    this.maxDate = new Date();
    this.maxDate.setDate(this.maxDate.getDate() + this.diaLimiteNotificacion);
    if (this.tran === 1026) {
      this.muestracobranza = false;
      if (this.tran !== 1026)
        this.consultar();
    }

  }

  ngAfterViewInit() {
  }

  consultar() {
    if (this.tran === 1026 && !this.esUsuarioApoyo) {
      this.mostrarMensajeNoApoyo();
      return;
    }
    this.encerarConsulta();
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta() {
    if ((this.tran === 111) && this.estaVacio(this.mcampos.cusuario)) {
      this.mostrarMensajeError('USUARIO REQUERIDO');
      return;
    } else if (this.tran === 111) {
      this.rqConsulta.cusuarioejecutivo = this.mcampos.cusuario;
    } else {
      this.rqConsulta.cusuarioejecutivo = (this.tran === 1026 && this.esUsuarioApoyo) ? this.datosApoyo.cusuarioapoyo : this.appService.dtoServicios.mradicacion.cusuario;
    }
    this.rqConsulta.CODIGOCONSULTA = "CONSULTACARTERANOTIFICACION";
    this.rqConsulta.mdatos = {};
    this.rqConsulta.mdatos.CTIPONOTIFICACION = 17;
    this.rqConsulta.grabarlog = '0';

  }

  public consultarApoyo() {
    const consulta = super.crearConsulta('TbpmUsuarioApoyo', 'N', 't.cusuarioapoyo', {}, {});
    consulta.addFiltroCondicion('pk.cusuario', this.appService.dtoServicios.mradicacion.cusuario, "=");
    consulta.addSubquery('TsegUsuarioDetalle', 'cpersona', 'cpersonaAsesor', 'i.pk.cusuario=t.cusuarioapoyo');
    consulta.addSubquery('TsegUsuarioDetalle', 'cpersona', 'cpersonaAsistente', 'i.pk.cusuario=t.pk.cusuario');
    this.addConsultaPorAlias('USUARIOAPOYO', consulta);
    super.consultar();
  }

  mostrarMensajeNoApoyo() {
    this.mostrarMensajeError('EL USUARIO ' + this.appService.dtoServicios.mradicacion.cusuario + ' NO ESTÁ REGISTRADO COMO USUARIO DE APOYO PARA UN ASESOR DE CRÉDITO');
  }

  public postQuery(resp: any) {
    this.msgserror = null;
    if (resp.OPERACIONESNOTIFICACION) {
      this.lregistros = resp.OPERACIONESNOTIFICACION;
      this.lregistrosaux = this.lregistros;
      super.postQueryEntityBean(resp.OPERACIONESNOTIFICACION);
      this.filterTable();
      if (resp.URLWHATSAPPNOTIFICACION != undefined && resp.URLWHATSAPPNOTIFICACION != null) {
        this.messageWhatsappNotificacion = resp.URLWHATSAPPNOTIFICACION;
      }
    } else if (resp.SEGUNDANOTIFICACIONCREDITO) {
      this.registro.mdatos.secuencia_valida = true;
      this.registro.pkdocumentosecuencia = resp.SEGUNDANOTIFICACIONCREDITO.pk;
      this.componentedocs.valoridrelacionado = this.registro.coperacion + "_" + this.registro.cgestion;
      this.componentedocs.consultarDocumentos();
    } else if (resp.hasOwnProperty('USUARIOAPOYO')) {
      if (resp.USUARIOAPOYO !== null) {
        this.esUsuarioApoyo = true;
        this.datosApoyo = resp.USUARIOAPOYO;
        this.consultar();
      } else {
        this.mostrarMensajeNoApoyo();
      }
    } else {
      console.log("no es correcto");
      this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'La secuencia ingresada no es válida' }];
      this.registro.mdatos.secuencia_valida = false;
    }

  }


  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();
    const mfiltrosMetodo: any = { pk_ccatalogo: 233, activo: true };
    const consultaProf = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, mfiltrosMetodo);
    consultaProf.cantidad = 10;
    const mfiltrosResultadoCobranza: any = { pk_ccatalogo: 234, activo: true };
    const consultaResultadoCobranza = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, mfiltrosResultadoCobranza);
    consultaResultadoCobranza.cantidad = 10;

    const mfiltrosMotivoAtraso: any = { pk_ccatalogo: 241, activo: true };
    const consultaMotivoAtraso = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, mfiltrosMotivoAtraso,);
    consultaMotivoAtraso.cantidad = 10;

    const mfiltrosDificultades: any = { pk_ccatalogo: 236, activo: true };
    const consultaDificultades = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, mfiltrosDificultades);
    consultaDificultades.cantidad = 10;

    const mfiltrosEventos: any = { pk_ccatalogo: 237, activo: true };
    const consultaEventos = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, mfiltrosEventos);
    consultaEventos.cantidad = 10;

    const mfiltrosGestion: any = { pk_ccatalogo: 238, activo: true };
    const consultaGestion = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, mfiltrosGestion);
    consultaGestion.cantidad = 10;

    const mfiltrosProblemaOperativo: any = { pk_ccatalogo: 239, activo: true };
    const consultaProblemaOperativo = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, mfiltrosProblemaOperativo);
    consultaProblemaOperativo.cantidad = 10;

    this.addConsultaCatalogos('MODOSPAGOCOBRANZA', consultaProf, this.lmodosdepago, super.llenaListaCatalogo, 'pk.cdetalle');
    this.addConsultaCatalogos('RESULTADOCOBRANZA', consultaResultadoCobranza, this.lresultadocobranza, super.llenaListaCatalogo, 'pk.cdetalle');
    this.addConsultaCatalogos('MOTIVOSATRASO', consultaMotivoAtraso, this.lmotivosatraso, super.llenaListaCatalogo, 'pk.cdetalle');
    this.addConsultaCatalogos('DIFICULTADESECONOMICAS', consultaDificultades, this.ldificultades, super.llenaListaCatalogo, 'pk.cdetalle');
    this.addConsultaCatalogos('EVENTOSPERSONALES', consultaEventos, this.leventospersonales, super.llenaListaCatalogo, 'pk.cdetalle');
    this.addConsultaCatalogos('GESTIONFINANCIERA', consultaGestion, this.lgestionfinanciera, super.llenaListaCatalogo, 'pk.cdetalle');
    this.addConsultaCatalogos('PROBLEMASOPERATIVOS', consultaProblemaOperativo, this.lproblemasoperativos, super.llenaListaCatalogo, 'pk.cdetalle');
    this.ejecutarConsultaCatalogos();
  }


  observacionKeyPres(event: KeyboardEvent) {
    if (!this.validarTexto(event)) {
      return false;
    }
    this.esCampoRequerido = true;
    if (this.registro.mdatos.observaciones != null) {
      if (this.registro.mdatos.observaciones.length > 40 - 2) {
        this.esCampoRequerido = false;
      }
    }
  }

  grabar(): void {
    if (this.tran === 1026 && !this.esUsuarioApoyo) {
      this.mostrarMensajeNoApoyo();
      return;
    }
    if (this.validaInformacion()) {
      return;
    }
    this.lmantenimiento = [];
    this.componentedocs.lregistrosRespaldo;
    this.rqMantenimiento.ctransaccion = 111;
    delete this.registro.mdatos.secuencia_valida;
    delete this.registro.mdatos.secuencia_archivo;
    this.rqMantenimiento.mdatos = this.registro;
    this.rqMantenimiento.nombreCatalogo = this.nombreCatalogo;
    super.grabar();
    this.mostrarDialogoGenerico = false;
  }

  public consultarDatosReporte(): void {
    console.log(this.registro);
    this.lmantenimiento = [];
    this.rqMantenimiento.generarreporte = true;
    this.rqMantenimiento.ctransaccion = 15;
    var valorVencido = this.registro.montocuota + this.registro.costoNotificacion;
    let parametro = {
      identificacion: this.registro.nidentificacion,
      CIUDADAGENCIA: this.appService.dtoServicios.mradicacion.nsucursal,
      DIASVENCIDO: this.registro.diasmorosidad.toString(),
      VALORVENCIDO: valorVencido.toFixed(2),
      cejecutivo: this.registro.cusuarioejecutivo,
      coperacion: this.registro.coperacion,
      cpersona: this.tran == 18 ? this.mfiltros.cpersona : (this.tran === 1026 && this.esUsuarioApoyo) ? this.datosApoyo.mdatos.cpersonaAsesor : this.appService.dtoServicios.mradicacion['cp'],
      es2danotificacioncredito: true,
      firmarDocumento: this.registro.firmardocumento,
      numerocuota: this.registro.numerocuota,
      totalcuotasvencidas: this.registro.totalcuotasvencidas
    }
    this.rqMantenimiento.parametros = parametro;
    this.componentedocs = null;
    super.grabar();
  }

  private generarReporte(parametros: any) {
    this.jasper.encerar();
    this.jasper.nombreReporteJasper = '12/2da_notificacion_credito.jasper';
    this.jasper.nombreArchivo = '2NOTIFICACION_ASESOR_CREDITO_' + this.registro["coperacion"];
    this.jasper.parametros = parametros;
    this.jasper.agregarparametrosgenerales();
    this.jasper.agregarParametrosCore();
    this.spinner.show();
    this.jasper.generaReporteCore();
    this.mostrarDialogoReporte = false;
  }


  public validarSecuencia() {
    if (this.registro.mdatos.secuencia_archivo == null || this.registro.mdatos.secuencia_archivo == "") {
      this.msgserror = [{ id: uuidv4(), severity: 'info', summary: 'Ingrese un número de secuencia para validar' }];
      return;
    }
    if (this.registro.cdetalleresultado != '1') {
      this.msgserror = [{ id: uuidv4(), severity: 'info', summary: 'No es necesario subir el archivo cuando no exista un compromiso de pago' }];
      return;
    }
    this.encerarConsulta();
    this.rqConsulta = {};
    this.registro.mdatos.secuencia_archivo = this.registro.mdatos.secuencia_archivo.toString().padStart(10, '0');
    this.mfiltros = {
      secuenciactual: this.registro.mdatos.secuencia_archivo,
      notificacioncoperacion: this.registro.coperacion,
      pk_ccatalogodocumento: this.CCATALOGODOCUMENTO,
      pk_ccatdetalledocumento: this.CCATDETALLEDOCUMENTO,
    };
    const consulta = super.crearConsulta('TgenDocumentoSecuencia', 'N', null, null, null, this.mfiltros);
    this.addConsulta(consulta);
    this.componentedocs = this.docsportransaccion;
    this.componentedocs.cmodulodocs = this.mod;
    this.componentedocs.ctransacciondocs = 111;
    super.consultar();
  }

  onSelectArchivoRegla(event) {
    const file = event.files[0];
    this.rqMantenimiento.mdatos.nombrearchivo = file.name;
    const fReader = new FileReader();
    fReader.addEventListener('loadend', this.actualizaArchivoRegla);
    fReader.readAsArrayBuffer(file);
  }

  public selectRegistro(registro: any) {
    this.habilitarWhatsapp = false;
    this.habilitarEmail = false;
    this.visibleCampos = false;
    this.visibleCamposMotivo = false;
    this.visibleCamposSubMotivo = false;
    this.lOpciones = [];
    this.labelMotivoAtraso = null;
    this.subirArchivo = false;
    this.subirArchivo = false;
    this.componentedocs = this.docsportransaccion;
    this.componentedocs.cmodulodocs = this.mod;
    this.componentedocs.ctransacciondocs = 111;
    this.componentedocs.valoridrelacionado = registro.coperacion + "_" + registro.cgestion;
    this.componentedocs.consultarDocumentos();
    this.componentedocs.mostrarSubir = this.subirArchivo;
    this.componentedocs.componenteprincipal.docup = this.subirArchivo;
    super.selectRegistro(registro);
    this.msgserror = null;
  }

  actualizaArchivoRegla = (event) => {
    const binary = [];
    const bytes = new Uint8Array(event.srcElement.result);
    const length = bytes.byteLength;
    for (let i = 0; i < length; i++) {
      binary[i] = bytes[i];
    }
    this.registro.mdatos.archivobytes = binary;
    console.log(this.registro);
  }

  public postCommit(resp: any) {
    if (resp.cod == 'SEG-040' || resp.cod == 'SEG-032') {
      this.msgserror = [{ id: uuidv4(), severity: 'error', summary: resp.msgusu }];
      return;
    }
    if (resp.generarreporte) {
      this.generarReporte(resp.parametros);
    } else {
      if (resp.cod == 'OK') {
        this.fijarLovUsuariosSelec(resp);
        if (resp.error) {
          this.mostrarMensajeWarn(resp.msgusu);
        }
      }
    }
  }

  validaInformacion() {
    if (this.registro.cdetalleresultado === null || this.registro.cdetalleresultado === undefined) {
      this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'INGRESE EL RESULTADO DE LA GESTIÓN' }];
      this.mostrarDialogoGenerico = true;
      return true;
    }
    if (this.registro.cdetalleresultado === '1') {
      if (this.registro.cdetalleopcionpago === null) {
        this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'SELECCIONE UNA OPCION DE PAGO' }];
        this.mostrarDialogoGenerico = true;
        return true;
      }
      if (this.registro.fpago === null) {
        this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'INGRESE LA FECHA DE COMPROMISO DE PAGO' }];
        this.mostrarDialogoGenerico = true;
        return true;
      }
      if (this.registro.montopago === null) {
        this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'INGRESE EL MONTO' }];
        this.mostrarDialogoGenerico = true;
        return true;
      }
    } else {
      if (this.registro.observaciones === null) {
        this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'EL COMENTARIO ES OBLIGATORIO SI HO HAY COMPROMISO DE PAGO' }];
        this.mostrarDialogoGenerico = true;
        return true;
      }
    }
    return false;
  }


  habilitarCampos(event: any): any {
    const isHabilitar: boolean = this.registro.cdetalleresultado === '1';
    const isHabilitarMotivo: boolean = this.registro.cdetalleresultado === '2';
    this.registro.observaciones = null;
    this.habilitarWhatsapp = false;
    this.habilitarEmail = false;
    if (isHabilitar) {
      this.visibleCampos = true;
      this.visibleCamposMotivo = false;
      this.visibleCamposSubMotivo = false;
      this.limpiarCampos();
      this.consultarValorCuotaDiasVencido(this.registro);
      this.validarCamposNotificacionWhatsapp(this.registro);
    } else if (isHabilitarMotivo) {
      this.visibleCamposMotivo = true;
      this.visibleCampos = false;
      this.limpiarCampos();
    } else {
      this.visibleCampos = false;
      this.esCampoRequerido = true;
      this.visibleCamposMotivo = false;
      this.visibleCamposSubMotivo = false;
      this.limpiarCampos();
    }
  }

  limpiarCampos() {
    this.registro.cdetalleopcionpago = null;
    this.registro.fpago = null;
    this.registro.montopago = null;
    this.registro.cdetallemotivoatraso = null;
    this.lOpciones = [];
    this.labelMotivoAtraso = null;
    this.nombreCatalogo = null;
    this.registro.observaciones = null;
  }

  public consultarValorCuotaDiasVencido(registro: any) {
    if (this.tran !== 111 && this.tran !== 1026) {
      return;
    }
    const rqConsulta: any = new Object();
    rqConsulta.CODIGOCONSULTA = 'CONSULTACXCCOBRANZAEXT';
    rqConsulta.CODIGOCONSULTASALDO = 'COBEXTRAJUDICIAL';
    rqConsulta.coperacion = registro.coperacion;
    rqConsulta.grabarlog = '0';
    this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe(
        resp => {
          this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
          if (resp.cod !== 'OK') {
            return;
          }
          this.registro.cservicio = resp.cservicio;
        },
        error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        });
  }

  mostrarGenerarReporte(reg: any) {
    if (reg.cdetallenotificacionactual === this.C_DETALLE_SEGUNDA_NOTIFICACION_CREDITO && reg.fpromesapagoactual != null) {
      this.msgserror = [{ id: uuidv4(), severity: 'info', summary: 'No es necesario generar la notificación debido a que ya se ha registrado la segunda notificación ' }];
      return;
    }
    if (reg.cdetallenotificacionactual === this.C_DETALLE_PRIMERA_NOTIFICACION_CREDITO) {
      super.selectRegistro(reg);
      this.mostrarDialogoReporte = true;
      this.mostrarDialogoGenerico = false;
      return;
    }
    if (reg.cdetallenotificacionactual === this.C_DETALLE_SEGUNDA_NOTIFICACION_CREDITO && reg.fpromesapagoactual == null) {
      super.selectRegistro(reg);
      this.mostrarDialogoReporte = true;
      this.mostrarDialogoGenerico = false;
      return;
    }
    if (reg.cdetallenotificacionactual == null) {
      super.selectRegistro(reg);
      this.mostrarDialogoReporte = true;
      this.mostrarDialogoGenerico = false;
      return;
    }
  }


  filterTable() {
    this.lregistros = this.lregistrosaux.filter((item) => {
      return (
        item.nidentificacion.toString().includes(this.filterIdentificacion) &&
        item.npersona.toLowerCase().includes(this.filterNombre.toLowerCase()) &&
        item.coperacion.toLowerCase().includes(this.filterOperacion.toLowerCase())
      );
    });
  }

  filterTableClear() {
    this.msgserror = null;
    this.lregistros = this.lregistrosaux.filter((item) => {
      return (
        item.nidentificacion.toString().includes(this.filterIdentificacion) &&
        item.npersona.toLowerCase().includes(this.filterNombre.toLowerCase()) &&
        item.coperacion.toLowerCase().includes(this.filterOperacion.toLowerCase())
      );
    });
  }

  mostrarLovUsuarios(): void {
    if (this.tran === 111) {
      this.lovUsuarios.mfiltrosigual.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
      this.lovUsuarios.mostrarSucursal = false;
      this.lovUsuarios.consultar();
      this.lovUsuarios.showDialog();
    }
  }

  fijarLovUsuariosSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.cusuario = reg.registro.mdatos.cusuario;
      this.mfiltros.cusuario = this.mcampos.cusuario;
      this.mfiltros.cpersona = reg.registro.mdatos.cpersona;
      this.mcampos.npersona = reg.registro.mdatos.npersona;
    }
    if (reg.cod == 'OK') {
      this.mfiltros.cusuario = this.mcampos.cusuario;
    }
    this.consultar();
  }

  public consultaOpeCartera(reg) {
    this.opeCar.mcampos.cpersona = reg.cpersona;
    this.opeCar.mcampos.coperacion = reg.coperacion;
    this.opeCar.consultar();
    this.opeCar.mostrarDialogoGenerico = true;
    this.opeCar.esPosicionConsolidada = true;
    this.opeCar.permisos.pagos = true;
  }

  public consultaOpeVista(reg) {
    this.opeVis.mcampos.cpersona = reg.cpersona;
    this.opeVis.mcampos.coperacion = reg.coperacion;
    this.opeVis.verCreditos = false;
    this.opeVis.verPlazo = false;
    this.opeVis.soloLectura = true;
    this.opeVis.soloAhorros = true;
    this.opeVis.consultar();
    this.opeVis.mostrarDialogoGenerico = true;
  }

  validarTexto(event: any): boolean {
    const teclaIngresada = event.key;
    const regex = /^[A-Za-záéíóúüñ\s]+$/;
    if (!regex.test(teclaIngresada)) {
      return false;
    }
    return true;
  }

  habilitarCrearNotificacion(registro: any): boolean {
    return (registro.fpromesapagoactual == null && registro.cdetallenotificacionactual === this.C_DETALLE_SEGUNDA_NOTIFICACION_CREDITO) ||
      (registro.fpromesapagoactual != null && registro.cdetallenotificacionactual === this.C_DETALLE_PRIMERA_NOTIFICACION_CREDITO) ||
      (registro.fpromesapagoactual == null && registro.cdetallenotificacionactual == null);
  }

  estaNotificado(registro: any): boolean {
    return (registro.fpromesapagoactual != null && registro.cdetallenotificacionactual === this.C_DETALLE_SEGUNDA_NOTIFICACION_CREDITO);
  }

  cambiarOrden(columna: string) {
    if (this.columnaParaOrdenar === columna) {
      this.ordenAscendente = !this.ordenAscendente;
    } else {
      this.ordenAscendente = true;
      this.columnaParaOrdenar = columna;
    }
    this.ordenarDatos();
  }

  ordenarDatos() {
    if (this.ordenAscendente) {
      this.lregistros.sort((a, b) => a[this.columnaParaOrdenar] > b[this.columnaParaOrdenar] ? 1 : -1);
    } else {
      this.lregistros.sort((a, b) => a[this.columnaParaOrdenar] < b[this.columnaParaOrdenar] ? 1 : -1);
    }
  }

  firmarDocumento(event: any) {
    if (event.checked) {
      this.registro.firmardocumento = true;
    } else {
      this.registro.firmardocumento = false;
    }
  }

  habilitarCamposObservacionAtraso(event: any): any {
    const isHabilitarDificultades: boolean = this.registro.cdetallemotivoatraso === '1';
    const isHabilitarEventos: boolean = this.registro.cdetallemotivoatraso === '2';
    const isHabilitarGestion: boolean = this.registro.cdetallemotivoatraso === '3';
    const isHabilitarOperativos: boolean = this.registro.cdetallemotivoatraso === '4';
    const isHabilitarOtros: boolean = this.registro.cdetallemotivoatraso === '5';

    this.lOpciones = [];
    const valueSeleccionado = this.registro.cdetallemotivoatraso;
    this.visibleCamposSubMotivo = true
    const label = this.lmotivosatraso.find(m => m.value === valueSeleccionado);
    this.labelMotivoAtraso = label['label'];

    if (isHabilitarDificultades) {
      this.lOpciones = this.ldificultades;
    }
    if (isHabilitarEventos) {
      this.lOpciones = this.leventospersonales;
    }
    if (isHabilitarGestion) {
      this.lOpciones = this.lgestionfinanciera;
    }
    if (isHabilitarOperativos) {
      this.lOpciones = this.lproblemasoperativos;
    }
    if (isHabilitarOtros) {
      this.visibleCamposSubMotivo = false;
      this.labelMotivoAtraso = null;
      this.registro.observaciones = null;
      const subMotivo = event;
      const cdetalle = this.lmotivosatraso.find(m => m.value === subMotivo);
      this.nombreCatalogo = cdetalle.label;
    }
  }

  obtenerCatalogoMotivoAtraso(event: any): any {

    const isDificultades: boolean = this.registro.cdetallemotivoatraso === '1';
    const isEventos: boolean = this.registro.cdetallemotivoatraso === '2';
    const isGestion: boolean = this.registro.cdetallemotivoatraso === '3';
    const isOperativos: boolean = this.registro.cdetallemotivoatraso === '4';
    this.nombreCatalogo = null;

    if (isDificultades) {
      const subMotivo = event;
      const cdetalle = this.ldificultades.find(m => m.value === subMotivo);
      this.nombreCatalogo = cdetalle.label;
    }
    if (isEventos) {
      const subMotivo = event;
      const cdetalle = this.leventospersonales.find(m => m.value === subMotivo);
      this.nombreCatalogo = cdetalle.label;
    }
    if (isGestion) {
      const subMotivo = event;
      const cdetalle = this.lgestionfinanciera.find(m => m.value === subMotivo);
      this.nombreCatalogo = cdetalle.label;
    }
    if (isOperativos) {
      const subMotivo = event;
      const cdetalle = this.lproblemasoperativos.find(m => m.value === subMotivo);
      this.nombreCatalogo = cdetalle.label;
    }

  }

  validarCamposNotificacionWhatsapp(reg: any) {
    this.habilitarWhatsapp = true;
    this.habilitarEmail = true;
    if (reg.cdetalleopcionpago == null || reg.fpago == null || reg.montopago == null) {
      this.habilitarWhatsapp = false;
      this.habilitarEmail = false;
    }
  }

  generaWhatsappLink(reg: any): any {
    if (this.validarNumCelular(reg.celular)) {
      const contacto = this.obtenerContactoDestinoWhatsapp(reg.celular);
      const ntipo_pago = this.lmodosdepago.find(elem => elem.value === reg.cdetalleopcionpago);
      const fecha_pago = this.appService.integerToFormatoFecha(this.fechaToInteger(reg.fpago));

      this.rutaURLWhatsapp = this.messageWhatsappNotificacion
        .replace('$contacto', contacto)
        .replace('$notificacion_credito', reg.comentarioCxC)
        .replace('$nombre_titular', reg.npersona)
        .replace('$tipo_pago', ntipo_pago.label)
        .replace('$coperacion', reg.coperacion.substr(-2))
        .replace('$fecha_pago', fecha_pago)
        .replace('$monto_pago', reg.montopago);
      window.open(this.rutaURLWhatsapp, '_blank');
    } else {
      super.mostrarMensajeError('SOCIO NO POSEE NÚMERO CELULAR O NÚMERO NO ES VÁLIDO');
      return;
    }
  }

  validarNumCelular(value: string): boolean {
    let numCelular;
    if (this.estaVacio(value) || value == null) {
      return;
    }
    if (value.startsWith('+')) {
      var arrNumTelefono = value.split(' ');
      numCelular = arrNumTelefono[1].trim();
    } else {
      numCelular = value.trim();
    }
    //valida que el string no contenga espacios y unicamente valores numericos 
    return /^\d+$/.test(numCelular);
  }

  obtenerContactoDestinoWhatsapp(value): string {
    let numCelular;
    if (value.startsWith('+')) {
      var arrNumTelefono = value.split(' ');
      numCelular = arrNumTelefono[0] + arrNumTelefono[1];
    } else if (value.length == 10 && value.startsWith('0')) {
      numCelular = this.prefijo_telefono_base + value.slice(1);
    } else {
      numCelular = this.prefijo_telefono_base + value;
    }
    //Devuelve numero telefonico con prefijo del pais sin el signo '+'
    return numCelular.slice(1);
  }

  notificarEmailCompromisoPago(reg: any) {
    let ntipopago = this.lmodosdepago.find(elem => elem.value === reg.cdetalleopcionpago);
    let fechapago = this.appService.integerToFormatoFecha(this.fechaToInteger(reg.fpago));
    const rqCMantenimiento: any = new Object();
    rqCMantenimiento.cmodulo = '12';
    rqCMantenimiento.ctransaccion = '1033';
    rqCMantenimiento.notificacioncredito = reg.comentarioCxC;
    rqCMantenimiento.nombrepersona = reg.npersona;
    rqCMantenimiento.tipopago = ntipopago.label;
    rqCMantenimiento.operacion = reg.coperacion.substr(-2);
    rqCMantenimiento.fechapago = fechapago;
    rqCMantenimiento.montopago = reg.montopago;
    rqCMantenimiento.cpersonaoperacion = reg.cpersona;
    rqCMantenimiento.tiponotificacion = 17;

    this.appService.dtoServicios.ejecutarRestMantenimiento(rqCMantenimiento, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe(
        resp => {
          this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
          if (resp.cod !== 'OK' || resp.cod == 'SEG-045') {
            this.msgserror = [{ id: uuidv4(), severity: 'error', summary: resp.msgusu }];
            return;
          }
          this.msgserror = [{ id: uuidv4(), severity: 'success', summary: resp.msgusuInfo }];
        },
        error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        });
  }
}
