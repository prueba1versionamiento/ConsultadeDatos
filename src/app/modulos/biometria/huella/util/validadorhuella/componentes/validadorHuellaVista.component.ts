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
import { HuellaPersonaDto } from './huellaPersona.dto';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-validador-huella-vista',
  templateUrl: 'validadorHuellaVista.html',
  standalone: true,
  imports: [SharedModule]
})
export class ValidadorHuellaVistaComponent extends BaseComponent implements OnInit, AfterViewInit, OnDestroy {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public onHuellaValidadaListener: EventEmitter<any> = new EventEmitter();

  public huellaCapturarUtil: HuellaCapturaUtil;

  public ldedos: SelectItem[] = [{ label: '...', value: null }];

  public mostrarDialogoValidador = false;

  public mostrarDialogoEnrolamiento = false;

  public habilitarGrabar = false;

  public habilitaBtnValidar = false;

  public estaEnrolado = false;

  public cdedoenrola;

  public enEsperaCaptura = false;

  public calidadminima;

  public lpersonas: HuellaPersonaDto[] = [];

  public mpersonas = {};

  public indiceTab = 0;

  public ctipoinstruccion;

  constructor(router: Router, appService: AppService, public alertService: AlertService, private spinner: NgxSpinnerService) {
    super(router, appService, 'TbioHuellaPersona', 'HUELLAPERSONA', false, true);
    this.componentehijo = this;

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
    this.huellaCapturarUtil.cerrar(false);
  }

  crearNuevo() {
    super.crearNuevo();
  }

  actualizar() {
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

    //this.huellaEnrolamientoUtil.cerrar();
    this.huellaCapturarUtil.cerrar(false);
    this.mostrarDialogoValidador = false;
    this.onHuellaValidadaListener.emit({ 'exito': false });
  }

  cancelarEnrolamiento() {
    this.limpiarMensajes();
    super.cancelar();
    //this.huellaEnrolamientoUtil.cerrar();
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
      // this.habilitaBtnValidar = true;
      this.onChange(0);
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
    super.postCommitEntityBean(resp);

    if (resp.cod == 'OK') {
      this.mostrarDialogoEnrolamiento = false;
      this.estaEnrolado = true;
      this.activarHuella();
    }
  }

  /**
   * Metodo que valida y arma para la consulta de huellas de la persona en el proceso de tramites
   */
  public validarHuellaDigitalTramites(): void {
    if (this.estaVacio(this.lpersonas)) {
      this.mostrarMensajeError('PARAMETROS REQUERIDOS PARA VALIDAR HUELLA DIGITAL');
    }

    this.mcampos.estramite = true;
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

  /**
   * 
   * @param ccompania 
   * @param cpersona 
   * @param identificacion 
   * @param nombre 
   */
  public validarHuellaDigital(coperacion, ctipoinstruccion): void {
    if (this.estaVacio(coperacion) || this.estaVacio(this.lpersonas)) {
      this.mostrarMensajeError('PARAMETROS REQUERIDOS PARA VALIDAR HUELLA DIGITAL');
    }

    this.ctipoinstruccion = ctipoinstruccion;
    this.mostrarDialogoValidador = true;
    this.enEsperaCaptura = false;

    let lcpersonas = [...this.lpersonas.map(x => x.cpersona)];
    let cpersonas = lcpersonas.join(',');
    this.mfiltrosesp.pk_cpersona = `in(${cpersonas})`;
    this.mfiltrosigual.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.mcampos.coperacion = coperacion;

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
    metadataMantenimiento.coperacion = this.mcampos.coperacion;
    metadataMantenimiento.estramite = (this.estaVacio(this.mcampos.estramite) ? false : this.mcampos.estramite);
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
    this.mostrarDialogoValidador = false;
    this.onHuellaValidadaListener.emit({ 'exito': this.huellaValida });
  }

  private activarHuella(): void {
    const metadataMantenimiento: any = new Object();
    metadataMantenimiento.cmoduloorigen = this.mod;
    metadataMantenimiento.ctransaccionorigen = this.tran;
    metadataMantenimiento.cpersona = this.registro.pk.cpersona;
    metadataMantenimiento.iphuella = this.mcampos.ip;
    metadataMantenimiento.cusuariovalida = this.appService.dtoServicios.mradicacion.cusuario;

    this.appService.dtoServicios.ejecutarRestMantenimiento(metadataMantenimiento, { tabindex: this.tabindex, absoluteurl: environment.ZIMA_BIOMETRIA_API + '/huelladigital/activar' }).subscribe(
      resp => {
        this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false });

        if (resp.cod == 'OK') {
          if (resp.resultadohuella) {
            this.mostrarMensajeSuccess('HUELLA ACTIVADA!: ' + resp.nombre);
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

    // Conjuntas
    if (this.ctipoinstruccion == 2) {
      return this.validaConjuntas();
    } else {
      return this.validaIndividual();
    }
  }

  validaConjuntas(): boolean {
    let valida = true;
    this.lpersonas.forEach(item => {
      if (item.crelacionfirma == 'Y' && item.huellavalida != true) {
        valida = false;
      }
    });

    if (!valida) {
      return valida;
    }

    let validosCount = 0;
    let validosOR = 0;
    let countOR = 0;
    this.lpersonas.forEach(item => {
      if (item.crelacionfirma != 'Y') {
        countOR++;
      }
      if (item.huellavalida) {
        validosCount++;
      }
      if (item.crelacionfirma != 'Y' && item.huellavalida) {
        validosOR++;
      }
    });

    if (validosCount <= 0) {
      return false;
    }

    if (countOR > 1) {
      if (validosOR >= 1) {
        return true;
      }
      return false;
    } else {
      return true;
    }
  }

  validaIndividual(): boolean {
    let valida = true;
    let validosCount = 0;

    this.lpersonas.forEach(item => {
      if (item.huellavalida) {
        validosCount++;
      }
      if (item.crelacionfirma == 'Y' && item.huellavalida != true) {
        valida = false;
      }
    });

    if (validosCount <= 0) {
      return false;
    }

    return valida;
  }
}

