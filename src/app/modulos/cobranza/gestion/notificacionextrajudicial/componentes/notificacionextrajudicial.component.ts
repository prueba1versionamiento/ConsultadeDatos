import { SelectItem } from 'primeng/api';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { DocsTransaccionComponent } from '@cima/modulos/documentos/util/docstransaccion/componentes/docsTransaccion.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { environment } from 'src/environments/environment';
import { ConsultaOperacionComponent } from '@cima/modulos/cartera/consultas/consultaoperacion/componentes/consultaOperacion.component';
import { ConsolidadoComponent } from '@cima/modulos/personas/posicioncons/submodulos/consolidado/componentes/_consolidado.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Message } from '@cima/libreria/Message';
import { v4 as uuidv4 } from 'uuid';
import { SharedModule } from '@cima/util/shared/shared.module';
import { FileUploadModule } from 'primeng/fileupload';
import { DocsTransaccionModule } from '@cima/modulos/documentos/util/docstransaccion/docsTransaccion.module';
import { ChipModule } from 'primeng/chip';

@Component({
  selector: 'app-notificacionextrajudicial',
  templateUrl: './notificacionextrajudicial.html',
  standalone: true,
  imports: [
    SharedModule, FileUploadModule, DocsTransaccionModule, LovPersonasComponent, LovUsuariosComponent, ConsultaOperacionComponent, ChipModule
    , ConsolidadoComponent
  ]
})
export class NotificacionextrajudicialComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(DocsTransaccionComponent, { static: true })
  docsportransaccion: DocsTransaccionComponent;

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;

  @ViewChild(LovUsuariosComponent, { static: false })
  private lovUsuarios: LovUsuariosComponent;

  @ViewChild(ConsultaOperacionComponent, { static: true })
  opeCar: ConsultaOperacionComponent;

  @ViewChild(ConsolidadoComponent, { static: true })
  opeVis: ConsolidadoComponent;

  msgs: Message[];
  public ltipovinculacion: SelectItem[] = [{ label: '...', value: null }];
  public lmodosdepago: SelectItem[] = [{ label: '...', value: null }];
  public lresultadocobranza: SelectItem[] = [{ label: '...', value: null }];
  public minDateValue = null;
  public maxDateValue = null;
  public esCampoRequerido = false;
  public visibleCampos = false;
  public msgserror: Message[];
  public muestracobranza = true;
  public subirArchivo = false;
  public mostrarSoloArchivo = false;
  filterIdentificacion = '';
  filterNombre = '';
  filterOperacion = '';
  filterCalificacion = '';
  lregistrosaux = [];
  componentedocsAux: any;
  columnaParaOrdenar = '';
  ordenAscendente = null;

  public esUsuarioApoyo = false;

  public datosApoyo: any;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'CONSULTACARTERANOTIFICACION', false);
  }


  ngOnInit(): void {
    this.componentehijo = this;
    super.init(this.formFiltros);
    let fInicio = this.integerToDate(Number(this.appService.dtoServicios.mradicacion.fcontable));
    fInicio.setDate(fInicio.getDate());
    this.minDateValue = fInicio;
    let fFin = this.integerToDate(Number(this.appService.dtoServicios.mradicacion.fcontable));
    fFin.setDate(fFin.getDate() + 28);
    this.maxDateValue = fFin;
    if (this.tran === 1028) {
      this.consultarApoyo();
    }
    if (this.tran === 10) { this.consultar(); }
    this.consultarCatalogos();
    this.componentedocs = this.docsportransaccion;
    this.componentedocs.cmodulodocs = this.mod;
    this.componentedocs.ctransacciondocs = 10;
    if (this.tran === 10 || this.tran === 1028) { this.muestracobranza = false; }
  }

  ngAfterViewInit() {
  }

  consultar() {
    if (this.tran === 1028 && !this.esUsuarioApoyo) {
      this.mostrarMensajeNoApoyo();
      return;
    }
    this.crearDtoConsulta();
    super.consultar();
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
    if (resp.hasOwnProperty('USUARIOAPOYO')) {
      if (resp.USUARIOAPOYO !== null) {
        this.esUsuarioApoyo = true;
        this.datosApoyo = resp.USUARIOAPOYO;
        this.encerarConsulta();
        this.consultar();
      } else {
        this.mostrarMensajeNoApoyo();
      }
      return;
    }
    this.lregistros = resp.OPERACIONESNOTIFICACION;
    this.lregistrosaux = this.lregistros;
    super.postQueryEntityBean(resp);
    this.filterTable();
  }

  public crearDtoConsulta() {
    if ((this.tran === 14 || this.tran === 13) && this.estaVacio(this.mfiltros.cusuario)) {
      this.mostrarMensajeError('USUARIO REQUERIDO');
      return;
    } else if (this.tran === 14 || this.tran === 13) {
      this.rqConsulta.cusuarioejecutivo = this.mfiltros.cusuario;
    } else {
      this.rqConsulta.cusuarioejecutivo = (this.tran === 1028 && this.esUsuarioApoyo) ? this.datosApoyo.cusuarioapoyo : this.appService.dtoServicios.mradicacion.cusuario;
    }
    this.rqConsulta.CODIGOCONSULTA = "CONSULTACARTERANOTIFICACION";
    this.rqConsulta.mdatos.CTIPONOTIFICACION = 13;
    this.rqConsulta.grabarlog = '0';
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
    this.esCampoRequerido = true;
    if (this.registro.observaciones != null) {
      if (this.registro.observaciones.length > 15 - 2) {
        this.esCampoRequerido = false;
      }
    }
  }


  eliminar() {
    super.eliminar();
  }

  cancelar() {
    super.cancelar();
  }

  actualizar() {
    super.actualizar();
  }


  public selectRegistro(registro: any) {
    this.mostrarSoloArchivo = false;
    this.visibleCampos = false;
    this.subirArchivo = false;
    if (registro.cdetallenotificacionactual == 13 && !this.estaVacio(registro.fpromesapagoactual)) {
      this.componentedocs.valoridrelacionado = registro.coperacion + "_" + registro.cgestion;
    } else {
      this.componentedocs.valoridrelacionado = "";
      this.mostrarSoloArchivo = true;
    }
    this.componentedocs.consultarDocumentos();
    this.componentedocs.mostrarSubir = this.subirArchivo;
    this.componentedocs.componenteprincipal.docup = this.subirArchivo;
    super.selectRegistro(registro);
  }

  habilitarCampos(event: any): any {
    const isHabilitar: boolean = this.registro.cdetalleresultado === '1';
    this.registro.mdatos.visitaabogado = false;
    this.subirArchivo = false;
    const carchivo = this.componentedocs.registro.carchivo;
    this.limpiar();
    if (isHabilitar) {
      this.visibleCampos = true;
      if ((this.registro.cdetallenotificacionactual === null || this.registro.cdetallenotificacionactual === undefined
        || this.registro.cdetallenotificacionactual === '10' || this.registro.cdetallenotificacionactual === '11' || this.registro.cdetallenotificacionactual === '12' || this.registro.cdetallenotificacionactual === '1')) {
        this.subirArchivo = true;
      } else if (this.registro.cdetallenotificacionactual === '13' && (carchivo === null || carchivo === undefined)) {
        this.subirArchivo = true;
      } else {
        this.subirArchivo = false;
      }
      this.consultarValorCuotaDiasVencido(this.registro);

    } else {
      this.visibleCampos = false;
      this.esCampoRequerido = true;
    }
    this.componentedocs.mostrarSubir = this.subirArchivo;
    this.componentedocs.componenteprincipal.docup = this.subirArchivo;
  }

  /**Muestra lov de personas */
  mostrarLovPersonas(): void {
    this.lovPersonas.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovPersonasSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.cpersona = reg.registro.cpersona;
      this.mcampos.npersonaabogado = reg.registro.nombre;
      this.registro.cpersonaabogado = reg.registro.cpersona;
    }
  }


  mostrarLovUsuarios(): void {
    if (this.tran === 13 || this.tran === 14) {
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

  public consultarValorCuotaDiasVencido(registro: any) {
    if (this.tran !== 10 && this.tran !== 13 && this.tran !== 14 && this.tran !== 1028) {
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

  filterTable() {
    this.columnaParaOrdenar = '';
    this.ordenAscendente = null;
    this.lregistros = this.lregistrosaux.filter((item) => {
      return (
        item.nidentificacion.toString().includes(this.filterIdentificacion) &&
        item.npersona.toLowerCase().includes(this.filterNombre.toLowerCase()) &&
        item.coperacion.toLowerCase().includes(this.filterOperacion.toLowerCase()) &&
        item.calificacion.toLowerCase().includes(this.filterCalificacion.toLowerCase())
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

  limpiar(): void {
    this.registro.cpersonaabogado = null;
    this.registro.cdetalleopcionpago = null;
    this.registro.fpago = null;
    this.registro.montopago = null;
    this.registro.observaciones = "";
    this.mcampos.cpersona = null;
    this.registro.cdetalleopcionpago = null;
    this.registro.fpago = null;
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
      if (this.registro.montopago === null || this.registro.montopago === undefined || this.registro.montopago == 0) {
        this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'INGRESE EL MONTO' }];
        this.mostrarDialogoGenerico = true;
        return true;
      }
      if (this.registro.mdatos.visitaabogado) {
        if (this.registro.cpersonaabogado === null) {
          this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'SELECCIONE UN ABOGADO' }];
          this.mostrarDialogoGenerico = true;
          return true;
        }
      }
      console.log(this.componentedocs.lAlfrescoDocuments[0])
      if (this.componentedocs.lAlfrescoDocuments[0] === null || this.componentedocs.lAlfrescoDocuments[0] === undefined) {
        this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'SUBA EL ARCHIVO PARA EL REGISTRO COMPROMISO DE PAGO' }];
        this.mostrarDialogoGenerico = true;
        return true;
      }
    } else {
      if (this.registro.observaciones === null) {
        this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'EL COMENTARIO ES OBLIGATORIO SI NO HAY COMPROMISO DE PAGO' }];
        this.mostrarDialogoGenerico = true;
        return true;
      }
    }
    return false;
  }

  grabar(): void {
    if (this.tran === 1028 && !this.esUsuarioApoyo) {
      this.mostrarMensajeNoApoyo();
      return;
    }
    if (this.validaInformacion()) {
      return;
    }
    if (this.registro.mdatos.visitaabogado) {
      this.registro.cpersonaejecutivo = null;
    }
    this.lmantenimiento = [];
    this.componentedocs.lregistrosRespaldo;
    this.rqMantenimiento.mdatos = this.registro;
    super.grabar();
    this.mostrarDialogoGenerico = false;
  }

  public postCommit(resp: any) {
    if (resp.cod == 'OK') {
      this.mostrarMensajeSuccess("TRANSACCIÓN FINALIZADA CORRECTAMENTE");
      if (this.tran === 10) {
        if (resp.error) {
          this.mostrarMensajeWarn(resp.msgusu);
        }
        this.consultar();
      }
    } else {
      this.mostrarMensajeError(resp.cod);
    }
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