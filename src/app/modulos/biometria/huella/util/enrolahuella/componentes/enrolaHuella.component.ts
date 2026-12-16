import { HuellaEnrolamientoUtil } from '@cima/modulos/biometria/huella/util/huellaEnrolamiento.util';
import { HuellaPersonaDto } from '@cima/modulos/biometria/huella/util/validadorhuella/componentes/huellaPersona.dto';
import { SelectItem } from 'primeng/api';
import { Component, OnInit, AfterViewInit, ViewChild, EventEmitter, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { environment } from 'src/environments/environment';
import { HuellaCapturaUtil } from '@cima/modulos/biometria/huella/util/huellaCaptura.util';
import { NgxSpinnerService } from "ngx-spinner";

@Component({
  selector: 'app-enrola-huella',
  templateUrl: 'enrolaHuella.html',
  standalone: false
})
export class EnrolaHuellaComponent extends BaseComponent implements OnInit, AfterViewInit, OnDestroy {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public onHuellaValidadaListener: EventEmitter<any> = new EventEmitter();

  public huellaEnrolamientoUtil: HuellaEnrolamientoUtil;

  public huellaCapturarUtil: HuellaCapturaUtil;

  public ldedos: SelectItem[] = [{ label: '...', value: null }];

  public mostrarDialogoValidador = false;

  public mostrarDialogoEnrolamiento = false;

  public habilitarGrabar = false;

  public habilitaBtnValidar = false;

  public estaEnrolado = false;

  public cdedoenrola;

  public enEsperaCaptura = false;

  public realizaAccion = false; // para controlar los datos al momento de cancelar un registro de huella

  public calidadminima;

  public lpersonas: HuellaPersonaDto[] = [];

  public mpersonas = {};

  public indiceTab = 0;

  public controlEdad = false;
  public huellaActiva = true;

  constructor(router: Router, appService: AppService, public alertService: AlertService, private spinner: NgxSpinnerService) {
    super(router, appService, 'TbioHuellaPersona', 'HUELLAPERSONA', false, true);
    this.componentehijo = this;

    this.huellaEnrolamientoUtil = new HuellaEnrolamientoUtil(alertService, spinner, true);
    this.huellaEnrolamientoUtil.onEnrollmentCompleteListener.subscribe(event => {
      this.enEsperaCaptura = false;

      if (!event.exito) {
        return;
      }

      let calidad = event.calidad;
      this.registro[this.cdedoenrola] = event.plantilla;
      this.registro.mdatos[this.cdedoenrola] = event.plantilla;
      this.registro['calidad' + this.cdedoenrola] = calidad;
      this.registro.ip = event.ip;

      if (Number(calidad) < this.calidadminima) {
        this.mostrarMensajeError(`LA CALIDAD MÍNIMA DE LA CAPTURA DEBE SER: ${this.calidadminima}, ACTUAL: ${calidad}`);
        return;
      }
      this.habilitarGrabar = true;
    });

    this.huellaCapturarUtil = new HuellaCapturaUtil(alertService, spinner, true);
    this.huellaCapturarUtil.onImageUpdateListener.subscribe(event => {
      this.lpersonas[this.indiceTab].imagenCapturada = event.imagen;
    });
    this.huellaCapturarUtil.onCaptureCompleteListener.subscribe(event => {
      this.enEsperaCaptura = false;
      if (!event.exito) {
        return;
      }

      setTimeout(() => {
        this.validarHuella(event.plantilla, event.ip);
      }, 500);
    });
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();
  }

  ngAfterViewInit() {
  }

  ngOnDestroy(): void {
    this.huellaEnrolamientoUtil.cerrar(false);
    this.huellaCapturarUtil.cerrar(false);
  }

  crearNuevo() {
    super.crearNuevo();
  }

  actualizar() {
    const persona = this.lpersonas[this.indiceTab];
    this.registro.pk.cpersona = persona.cpersona;
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    super.actualizar();
  }

  eliminar() {
    super.eliminar();
  }

  cancelarValidador() {
    this.limpiarMensajes();
    super.cancelar();

    this.lpersonas.forEach(item => {
      item.huellavalida = false;
    });

    this.huellaEnrolamientoUtil.cerrar();
    this.huellaCapturarUtil.cerrar(false);
    this.mostrarDialogoValidador = false;
  }

  cancelarEnrolamiento() {
    this.limpiarMensajes();
    if (this.registro.esnuevo) {
      super.cancelar();
    } else {
      // es para que se coleque los datos originales si realizo alguna captura de huella 
      if (this.realizaAccion && !this.estaVacio(this.registro['calidad' + this.cdedoenrola])) {
        this.lregistrosOriginales.forEach(o => {
          if (o.pk.cpersona == this.registro.pk.cpersona) {
            this.registro['calidad' + this.cdedoenrola] = o['calidad' + this.cdedoenrola];
            this.registro[this.cdedoenrola] = o[this.cdedoenrola];
            this.registro.mdatos[this.cdedoenrola] = null;
          }
        });
      }
      // valida que los datos de las huellas sean de calidad segun el parametro.
      const keysregistro = Object.keys(this.registro);
      keysregistro.forEach(campo => {
        if (!this.estaVacio(this.registro['calidad' + campo])) {
          const calidadexito = (this.registro['calidad' + campo] >= this.calidadminima) ? true : false;

          if (!calidadexito && !this.realizaAccion) {
            this.registro['calidad' + this.cdedoenrola] = null;
            this.registro[this.cdedoenrola] = null;
            this.registro.mdatos[this.cdedoenrola] = null;
          }
        }
      });

    }

    this.huellaEnrolamientoUtil.cerrar();
    this.mostrarDialogoEnrolamiento = false;
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  consultar() {
    this.crearDtoConsulta();

    // Para que la consulta del backend de biometria tenga un canal y usuario
    this.rqConsulta.u = this.appService.dtoServicios.mradicacion.cusuario;
    this.rqConsulta.ccanal = this.appService.dtoServicios.mradicacion.ccanal;
    super.consultar({ baseurl: environment.ZIMA_BIOMETRIA_API });
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', '', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
    this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);

    if (resp.cod == 'OK') {
      this.onChange(this.indiceTab);
      if (this.tran == 91) {
        if (this.estaVacio(this.registro.cestatus)) {
          this.huellaActiva = false;
          return this.mostrarMensajeError("LA PERSONA NO TIENE REGISTRADA NINGUNA HUELLA. POR FAVOR IR A LA TRANSACCIÓN 33-20 ENROLAR HUELLA PERSONA");
        }
        this.huellaActiva = (this.registro.cestatus === 'ACT') ? true : false;
        if (this.huellaActiva == false) {
          return this.mostrarMensajeError("LAS HUELLAS DE LA PERSONA NO ESTA ACTIVADAS. POR FAVOR ACTIVAR LA HUELLA EN LA TRANSACCIÓN 33-20 ENROLAR HUELLA PERSONA");
        }
      } else {
        this.huellaActiva = true;
      }
    }

    if (resp.cod == 'oracle.jdbc.OracleDatabaseException') {
      this.mostrarMensajeError("PRIMERO TIENE QUE INGRESAR FIRMANTES O SELECCIONAR LA PERSONAS");
    }
  }

  grabar(): void {
    this.lmantenimiento = [];

    this.rqMantenimiento.CODMODULOORIGEN = this.mod;
    this.rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
    this.rqMantenimiento.cmodulo = 33;
    this.rqMantenimiento.ctransaccion = 20;
    // Para que backend de biometria tenga el usuario y canal de donde se llama
    this.rqMantenimiento.u = this.appService.dtoServicios.mradicacion.cusuario;
    this.rqMantenimiento.ccanal = this.appService.dtoServicios.mradicacion.ccanal;

    this.actualizar();
    this.crearDtoMantenimiento();
    super.grabar({ baseurl: environment.ZIMA_BIOMETRIA_API });
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    if (resp.cod == 'OK' && this.registro.esnuevo) {
      this.enrolarHuellaDigital();
    }
    super.postCommitEntityBean(resp);

    if (resp.cod == 'OK') {
      this.mostrarDialogoEnrolamiento = false;
      this.estaEnrolado = true;
    }
  }

  /**
   * 
   * @param ccompania 
   * @param cpersona 
   * @param identificacion 
   * @param nombre 
   */
  public enrolarHuellaDigital(): void {
    if (this.estaVacio(this.lpersonas)) {
      this.mostrarMensajeError('PARAMETROS REQUERIDOS PARA VALIDAR HUELLA DIGITAL');
    }

    this.mostrarDialogoValidador = true;
    this.enEsperaCaptura = false;

    let lcpersonas = [...this.lpersonas.map(x => x.cpersona)];
    let cpersonas = lcpersonas.join(',');
    this.mfiltrosesp.pk_cpersona = `in(${cpersonas})`;
    this.mfiltrosigual.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;

    this.mpersonas = {};
    this.lpersonas.forEach(item => {
      item.cverificacionhuella = null;
      item.huellavalida = false;
      this.mpersonas[item.cpersona] = item;
    });

    this.consultar();
  }

  onChange(index) {
    this.limpiarMensajes();
    this.indiceTab = index;
    let persona = this.lpersonas[this.indiceTab];
    let lpersonafilter = this.lregistros.filter(item => item.pk.cpersona == persona.cpersona);
    if (lpersonafilter.length > 0) {
      this.selectRegistro(lpersonafilter[0]);
    } else {
      this.crearNuevo();
      this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
      this.registro.pk.cpersona = persona.cpersona;
    }

    this.estaEnrolado = false;
    if (!this.estaVacio(this.registro.pk.cpersona)) {
      if (!this.estaVacio(this.registro.z1)) {
        this.estaEnrolado = true;
      }
      if (!this.estaVacio(this.registro.z2)) {
        this.estaEnrolado = true;
      }
      if (!this.estaVacio(this.registro.z3)) {
        this.estaEnrolado = true;
      }
      if (!this.estaVacio(this.registro.z4)) {
        this.estaEnrolado = true;
      }
      if (!this.estaVacio(this.registro.z5)) {
        this.estaEnrolado = true;
      }

      if (!this.estaVacio(this.registro.d1)) {
        this.estaEnrolado = true;
      }
      if (!this.estaVacio(this.registro.d2)) {
        this.estaEnrolado = true;
      }
      if (!this.estaVacio(this.registro.d3)) {
        this.estaEnrolado = true;
      }
      if (!this.estaVacio(this.registro.d4)) {
        this.estaEnrolado = true;
      }
      if (!this.estaVacio(this.registro.d5)) {
        this.estaEnrolado = true;
      }
    }
    if (!this.estaEnrolado) {
      this.mostrarMensajeWarn('REGISTRE LA HUELLA DIGITAL DE LA PERSONA');
    }
  }

  abrirDialogoEnrolamiento(cdedo) {
    this.limpiarMensajes();
    this.cdedoenrola = cdedo;

    this.mostrarDialogoEnrolamiento = true;
    this.realizaAccion = false;
    this.enEsperaCaptura = false;
    this.habilitarGrabar = false;
    this.huellaEnrolamientoUtil.imagenCapturada = null;
  }

  capturarHuellaEnrolamiento() {
    this.enEsperaCaptura = true;
    this.realizaAccion = true;

    if (!this.huellaEnrolamientoUtil.conectado) {
      this.huellaEnrolamientoUtil.conectar();

      setTimeout(() => {
        if (this.huellaEnrolamientoUtil.conectado) {
          this.huellaEnrolamientoUtil.enrolar();
        } else {
          this.enEsperaCaptura = false;
        }
      }, 1000);
    } else {
      this.huellaEnrolamientoUtil.enrolar();
    }
  }

  isMostrarDialogoEnrolamiento() {
    return this.mostrarDialogoGenerico && (this.huellaEnrolamientoUtil.conectado || this.huellaEnrolamientoUtil.enrolado);
  }

  capturarHuellaVerificar() {
    this.enEsperaCaptura = true;

    if (!this.huellaCapturarUtil.conectado) {
      this.huellaCapturarUtil.conectar();
      this.habilitarGrabar = false;

      setTimeout(() => {
        this.habilitarGrabar = true;
        if (this.huellaCapturarUtil.conectado) {
          this.huellaCapturarUtil.capturar();
        } else {
          this.enEsperaCaptura = false;
        }
      }, 1000);
    } else {
      this.huellaCapturarUtil.capturar();
    }
  }

  private validarHuella(plantillabase64, ip): void {
    this.mcampos.ip = ip;
    const metadataMantenimiento: any = new Object();
    metadataMantenimiento.cmoduloorigen = this.mod;
    metadataMantenimiento.ctransaccionorigen = this.tran;
    // metadataMantenimiento.cmodulo = 33;
    // metadataMantenimiento.ctransaccion = 21;
    metadataMantenimiento.cpersona = this.registro.pk.cpersona;
    metadataMantenimiento.plantillabase64 = plantillabase64;
    metadataMantenimiento.iphuella = ip;
    metadataMantenimiento.cusuariovalida = this.appService.dtoServicios.mradicacion.cusuario;

    this.appService.dtoServicios.ejecutarRestMantenimiento(metadataMantenimiento, { tabindex: this.tabindex, absoluteurl: environment.ZIMA_BIOMETRIA_API + '/huelladigital/verificar' }).subscribe(
      resp => {
        this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false });

        if (resp.cod == 'OK') {
          if (resp.resultadohuella) {
            this.mostrarMensajeSuccess('HUELLA VALIDADA!: ' + resp.nombre);

            this.lpersonas[this.indiceTab].cdedo = resp.cdedo;
            this.lpersonas[this.indiceTab].cverificacionhuella = resp.cverificacionhuella;
            this.lpersonas[this.indiceTab].huellavalida = true;
          } else {
            this.mostrarMensajeError(`LA PERSONA: ${resp.nombre} NO PASÓ LA VALIDACIÓN DE HUELLA DIGITAL`);
          }
        }
      },
      error => {
        this.appService.dtoServicios.manejoError(null, error);
      }
    );
  }

  continuar() {
    this.limpiarMensajes();
    this.mostrarDialogoValidador = false;

    this.huellaEnrolamientoUtil.cerrar();
    this.huellaCapturarUtil.cerrar(false);

    this.onHuellaValidadaListener.emit({ 'exito': this.huellaValida });
  }

  public activarHuellaPostCommit(resp: any): void {
    if (resp.cod == 'OK' && this.huellaValida) {
      let i = 1;
      this.lpersonas.forEach(o => {
        this.activarhuella(o.cpersona, null, true, i);
        i++;
      })
    }
  }

  public activarHuellaAntesGrabar(componente: BaseComponent) {
    if (this.huellaValida) {
      this.lpersonas.forEach((item, index) => {
        this.activarhuella(item.cpersona, componente, false, index + 1);
      })
    }
  }

  private activarhuella(cpersona: number, componente: BaseComponent = null, mostrarmsgexito: boolean = false, firmantes: number = 0) {
    const metadataMantenimiento: any = new Object();
    metadataMantenimiento.cmoduloorigen = this.mod;
    metadataMantenimiento.ctransaccionorigen = this.tran;
    metadataMantenimiento.cpersona = cpersona;
    metadataMantenimiento.iphuella = this.mcampos.ip;
    metadataMantenimiento.cusuariovalida = this.appService.dtoServicios.mradicacion.cusuario;

    this.appService.dtoServicios.ejecutarRestMantenimiento(metadataMantenimiento, { tabindex: this.tabindex, absoluteurl: environment.ZIMA_BIOMETRIA_API + '/huelladigital/activar' }).subscribe(
      resp => {
        this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false, limpiamsg: false });

        if (resp.cod == 'OK') {
          if (resp.resultadohuella) {
            if (componente != null && this.lpersonas.length == firmantes) {
              componente.grabar();
            }
            if (mostrarmsgexito) {
              this.mostrarMensajeSuccess('HUELLA ACTIVADA!: ' + resp.nombre);
            }
          } else {
            this.mostrarMensajeError(`HUELLA NO ACTIVA: ${resp.nombre}`);
          }
        }
      },
      error => {
        this.appService.dtoServicios.manejoError(null, error);
      }
    );
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consultaProf = super.crearConsulta('TbioDedo', 'Y', 't.nombre', null, null, null);
    consultaProf.cantidad = 20;
    this.addConsultaCatalogos('LDEDOS', consultaProf, this.ldedos, super.llenaListaCatalogo, 'pk');

    const consultaParams = super.crearConsulta('TbioParametros', 'Y', 't.nombre', null, { "pk_codigo": "in('BIO_NUM_CAPTURAS','BIO_CALIDAD')" }, null);
    consultaParams.cantidad = 20;
    this.addConsultaCatalogos('BIOPARAMETROS', consultaParams, null, super.llenaListaCatalogo, 'pk');

    // Para que la consulta de catalogo del backend de biometria tenga un canal y usuario
    this.rqConsultaCatalogos.u = this.appService.dtoServicios.mradicacion.cusuario;
    this.rqConsultaCatalogos.ccanal = this.appService.dtoServicios.mradicacion.ccanal;
    this.ejecutarConsultaCatalogos({ autoconscatalogo: false, baseurl: environment.ZIMA_BIOMETRIA_API });
  }

  postQueryCatalogos(resp) {
    let lparams = resp.BIOPARAMETROS;
    if (lparams) {
      lparams.forEach(item => {
        if (item.pk.codigo == 'BIO_CALIDAD') {
          this.calidadminima = item.numero;
        }
      });
    }
  }

  get huellaValida(): boolean {
    if (this.estaVacio(this.lpersonas)) {
      return false;
    }

    let valida = true;
    this.lpersonas.forEach(item => {
      if (item.huellavalida != true) {
        valida = false;
      }
    });

    return valida;
  }
}

