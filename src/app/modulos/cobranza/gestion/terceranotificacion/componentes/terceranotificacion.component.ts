import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { SelectItem } from 'primeng/api';
import { NgxSpinnerService } from "ngx-spinner";
import { DocsTransaccionComponent } from '@cima/modulos/documentos/util/docstransaccion/componentes/docsTransaccion.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { NgForm } from '@angular/forms';
import { ConsultaOperacionComponent } from '@cima/modulos/cartera/consultas/consultaoperacion/componentes/consultaOperacion.component';
import { environment } from 'src/environments/environment';
import { ConsolidadoComponent } from '@cima/modulos/personas/posicioncons/submodulos/consolidado/componentes/_consolidado.component';
import { Message } from '@cima/libreria/Message';
import { v4 as uuidv4 } from 'uuid';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { DocsTransaccionModule } from '@cima/modulos/documentos/util/docstransaccion/docsTransaccion.module';
import { ChipModule } from 'primeng/chip';

@Component({
  selector: 'app-componentes',
  templateUrl: './terceranotificacion.component.html',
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
export class TerceraNotificacionComponent extends BaseComponent implements OnInit, AfterViewInit {
  msgserror: Message[];
  public ltipovinculacion: SelectItem[] = [{ label: '...', value: null }];
  public lmodosdepago: SelectItem[] = [{ label: '...', value: null }];
  public lresultadocobranza: SelectItem[] = [{ label: '...', value: null }];
  public minDate: Date | undefined;
  public maxDate: Date | undefined;
  public esCampoRequerido = true;
  private CCATALOGODOCUMENTO = "401";
  private CCATDETALLEDOCUMENTO = 9;
  public visibleCampos = false;
  public mostrarDialogoReporte = false;
  public muestracobranza = true;
  public subirArchivo = false;
  filterIdentificacion = '';
  filterOperacion = '';
  filterNombre = '';
  lregistrosaux = [];
  diaLimiteNotificacion = 28;
  rangoMaximoDias3Notificacion = 60;
  columnaParaOrdenar = '';
  ordenAscendente = null;
  C_DETALLE_PRIMERA_NOTIFICACION: String = '10';
  C_DETALLE_SEGUNDA_NOTIFICACION: String = '11';
  C_DETALLE_TERCERA_NOTIFICACION: String = '12';

  public esUsuarioApoyo = false;

  public datosApoyo: any;

  @ViewChild(ConsultaOperacionComponent, { static: true })
  opeCar: ConsultaOperacionComponent;

  @ViewChild(ConsolidadoComponent, { static: true })
  opeVis: ConsolidadoComponent;

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('1_notificacion_repo', { static: false })
  public jasper: JasperComponent;

  @ViewChild(LovUsuariosComponent, { static: false })
  private lovUsuarios: LovUsuariosComponent;

  @ViewChild(DocsTransaccionComponent, { static: true })
  docsportransaccion: DocsTransaccionComponent;

  constructor(router: Router, appService: AppService, private spinner: NgxSpinnerService) {
    super(router, appService, 'ABSTRACT', 'TERCERANOTIFICACION', false);
  }


  ngOnInit(): void {
    this.componentehijo = this;
    this.spinner.show();
    super.init(this.formFiltros);
    if (this.tran === 1027) {
      this.consultarApoyo();
    }
    this.consultarCatalogos();
    this.minDate = new Date();
    this.maxDate = new Date();
    this.maxDate.setDate(this.maxDate.getDate() + this.diaLimiteNotificacion);
    if (this.tran === 17 || this.tran === 1027) {
      this.muestracobranza = false;
      if (this.tran !== 1027)
        this.consultar();
    }
  }

  ngAfterViewInit() {
  }

  consultar() {
    if ((this.tran === 19) && this.estaVacio(this.mfiltros.cusuario)) {
      this.mostrarMensajeError('USUARIO REQUERIDO');
      return;
    }
    if (this.tran === 1027 && !this.esUsuarioApoyo) {
      this.mostrarMensajeNoApoyo();
      return;
    }
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta() {
    if (this.tran === 19) {
      this.rqConsulta.cusuarioejecutivo = this.mfiltros.cusuario;
    } else {
      this.rqConsulta.cusuarioejecutivo = (this.tran === 1027 && this.esUsuarioApoyo) ? this.datosApoyo.cusuarioapoyo : this.appService.dtoServicios.mradicacion.cusuario;
    }
    this.rqConsulta.CODIGOCONSULTA = "CONSULTACARTERANOTIFICACION";
    this.rqConsulta.mdatos = {};
    this.rqConsulta.mdatos.CTIPONOTIFICACION = 12;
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
    } else if (resp.TERCERANOTIFICACION) {
      console.log("secuencia valida")
      this.registro.mdatos.secuencia_valida = true;
      this.registro.pkdocumentosecuencia = resp.TERCERANOTIFICACION.pk;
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
    this.addConsultaCatalogos('MODOSPAGOCOBRANZA', consultaProf, this.lmodosdepago, super.llenaListaCatalogo, 'pk.cdetalle');
    this.addConsultaCatalogos('RESULTADOCOBRANZA', consultaResultadoCobranza, this.lresultadocobranza, super.llenaListaCatalogo, 'pk.cdetalle');
    this.ejecutarConsultaCatalogos();
  }


  observacionKeyPres(event: KeyboardEvent) {
    if (!this.validarTexto(event)) {
      return false;
    }
    this.esCampoRequerido = true;
    if (this.registro.mdatos.observaciones != null) {
      if (this.registro.mdatos.observaciones.length > 15 - 2) {
        this.esCampoRequerido = false;
      }
    }
  }

  grabar(): void {
    if (this.tran === 1027 && !this.esUsuarioApoyo) {
      this.mostrarMensajeNoApoyo();
      return;
    }
    if (this.validaInformacion()) {
      return;
    }
    this.lmantenimiento = [];
    this.componentedocs.lregistrosRespaldo;
    this.rqMantenimiento.ctransaccion = 17;
    delete this.registro.mdatos.secuencia_valida;
    delete this.registro.mdatos.secuencia_archivo;
    this.rqMantenimiento.mdatos = this.registro;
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
      cpersona: this.tran == 19 ? this.mfiltros.cpersona : (this.tran === 1027 && this.esUsuarioApoyo) ? this.datosApoyo.mdatos.cpersonaAsesor : this.appService.dtoServicios.mradicacion['cp'],
      es3eranotificacion: true,
    }
    this.rqMantenimiento.parametros = parametro;
    this.componentedocs = null;
    super.grabar();
  }

  private generarReporte(parametros: any) {
    this.jasper.encerar();
    this.jasper.nombreReporteJasper = '12/3era_notificacion.jasper';
    this.jasper.nombreArchivo = '3ERA_NOTIFICACION_' + this.registro["coperacion"];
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
    var filtrosSecuencia = {
      secuenciactual: this.registro.mdatos.secuencia_archivo,
      pk_ccatalogodocumento: this.CCATALOGODOCUMENTO,
      pk_ccatdetalledocumento: this.CCATDETALLEDOCUMENTO,
      notificacioncoperacion: this.registro.coperacion
    };
    const consulta = super.crearConsulta('TgenDocumentoSecuencia', 'N', null, null, null, filtrosSecuencia);
    this.addConsulta(consulta);
    this.componentedocs = this.docsportransaccion;
    this.componentedocs.cmodulodocs = this.mod;
    this.componentedocs.ctransacciondocs = 17;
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
    this.visibleCampos = false;
    this.subirArchivo = false;
    this.componentedocs = this.docsportransaccion;
    this.componentedocs.cmodulodocs = this.mod;
    this.componentedocs.ctransacciondocs = 17;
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
    if (resp.generarreporte) {
      this.generarReporte(resp.parametros);
    } else {
      if (resp.cod == 'OK') {
        if (resp.error) {
          this.mostrarMensajeWarn(resp.msgusu);
        }
        this.consultar();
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
    this.registro.observaciones = null;
    if (isHabilitar) {
      this.visibleCampos = true;
      this.registro.cdetalleopcionpago = null;
      this.registro.fpago = null;
      this.registro.montopago = null;
      this.consultarValorCuotaDiasVencido(this.registro);
    } else {
      this.visibleCampos = false;
      this.esCampoRequerido = true;
      this.registro.fpago = null;
    }
  }


  public consultarValorCuotaDiasVencido(registro: any) {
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
    if (reg.cdetallenotificacionactual === this.C_DETALLE_TERCERA_NOTIFICACION && reg.fpromesapagoactual != null) {
      this.msgserror = [{ id: uuidv4(), severity: 'info', summary: 'No es necesario generar la notificación debido a que ya se ha registrado la 3era notificación ' }];
      return;
    }
    if (reg.cdetallenotificacionactual === this.C_DETALLE_PRIMERA_NOTIFICACION) {
      super.selectRegistro(reg);
      this.mostrarDialogoReporte = true;
      this.mostrarDialogoGenerico = false;
      return;
    }
    if (reg.cdetallenotificacionactual === this.C_DETALLE_SEGUNDA_NOTIFICACION) {
      super.selectRegistro(reg);
      this.mostrarDialogoReporte = true;
      this.mostrarDialogoGenerico = false;
      return;
    }
    if (reg.cdetallenotificacionactual === this.C_DETALLE_TERCERA_NOTIFICACION && reg.fpromesapagoactual == null) {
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
    if (this.tran === 19) {
      this.lovUsuarios.mfiltrosigual.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
      this.lovUsuarios.mostrarSucursal = false;
      this.lovUsuarios.consultar();
      this.lovUsuarios.showDialog();
    }
  }

  fijarLovUsuariosSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltros.cusuario = reg.registro.mdatos.cusuario;
      this.mfiltros.cpersona = reg.registro.mdatos.cpersona;
      this.mcampos.npersona = reg.registro.mdatos.npersona;
      this.consultar();
    }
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
    return (registro.fpromesapagoactual == null && registro.cdetallenotificacionactual === this.C_DETALLE_TERCERA_NOTIFICACION) ||
      (registro.fpromesapagoactual != null && registro.cdetallenotificacionactual === this.C_DETALLE_SEGUNDA_NOTIFICACION) ||
      (registro.fpromesapagoactual != null && registro.cdetallenotificacionactual === this.C_DETALLE_PRIMERA_NOTIFICACION) ||
      (registro.fpromesapagoactual == null && registro.cdetallenotificacionactual == null);
  }

  estaNotificado(registro: any): boolean {
    return (registro.fpromesapagoactual != null && registro.cdetallenotificacionactual === this.C_DETALLE_TERCERA_NOTIFICACION);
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


}
