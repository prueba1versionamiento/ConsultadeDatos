import { SelectItem } from 'primeng/api';
import { Component, OnInit, AfterViewInit, ViewChild, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { environment } from 'src/environments/environment';
import { NgxSpinnerService } from "ngx-spinner";
import { HuellaEnrolamientoUtil } from '@cima/modulos/biometria/huella/util/huellaEnrolamiento.util';
import { HuellaCapturaUtil } from '@cima/modulos/biometria/huella/util/huellaCaptura.util';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-huella-enrolamiento',
  templateUrl: 'enrolamiento.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent]
})
export class EnrolamientoComponent extends BaseComponent implements OnInit, AfterViewInit, OnDestroy {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;

  public huellaEnrolamientoUtil: HuellaEnrolamientoUtil;

  public huellaCapturarUtil: HuellaCapturaUtil;

  public ldedos: SelectItem[] = [{ label: '...', value: null }];

  public habilitarGrabar = false;

  public cdedoenrola;

  public enEsperaCaptura = false;

  public cverificacionhuella = null;

  public calidadminima;

  mostrarDialogoVerificar = false;

  imagenCapturadaVerifica: any;

  public activohuella = false;

  public irActivacionCuentas = false;

  constructor(router: Router, appService: AppService, public alertService: AlertService, private spinner: NgxSpinnerService) {
    super(router, appService, 'TbioHuellaPersona', 'HUELLAPERSONA', true);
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
      this.imagenCapturadaVerifica = event.imagen;
    });
    this.huellaCapturarUtil.onCaptureCompleteListener.subscribe(event => {
      this.enEsperaCaptura = false;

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
    super.actualizar();
  }

  eliminar() {
    super.eliminar();
  }

  cancelar() {
    super.cancelar();

    this.limpiarMensajes();
    this.huellaEnrolamientoUtil.cerrar();
  }

  cancelarVerificar() {
    this.limpiarMensajes();
    this.huellaCapturarUtil.cerrar(false);
    this.mostrarDialogoVerificar = false;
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
    const consulta = super.crearConsulta(this.entityBean, 'N', '', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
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
  }

  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento

    this.rqMantenimiento.CODMODULOORIGEN = this.mod;
    this.rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
    // Para que backend de biometria tenga el usuario y canal de donde se llama
    this.rqMantenimiento.u = this.appService.dtoServicios.mradicacion.cusuario;
    this.rqMantenimiento.ccanal = this.appService.dtoServicios.mradicacion.ccanal;

    this.actualizarFormulario();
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
      this.mostrarDialogoGenerico = false;
    } else {
      this.registro[this.cdedoenrola] = null;
      this.registro.mdatos[this.cdedoenrola] = null;
      this.registro['calidad' + this.cdedoenrola] = null;
    }
  }

  mostrarLovPersona(): void {
    this.lovPersonas.showDialog();
  }

  fijarLovPersonaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltrosigual.pk_cpersona = reg.registro.cpersona;
      this.mfiltrosigual.pk_ccompania = reg.registro.ccompania;

      this.mcampos.npersona = reg.registro.nombre;
      this.mcampos.identificacion = reg.registro.identificacion;
      this.consultar();
    }
  }

  abrirDialogoEnrolamiento(cdedo) {
    this.limpiarMensajes();
    this.cdedoenrola = cdedo;

    if (this.estaVacio(this.registro.pk.cpersona)) {
      this.crearNuevo();
      this.registro.pk.ccompania = this.mfiltrosigual.pk_ccompania;
      this.registro.pk.cpersona = this.mfiltrosigual.pk_cpersona;
      this.mostrarDialogoGenerico = true;
      this.actualizarFormulario();
    }

    super.selectRegistro(this.registro);

    this.mostrarDialogoGenerico = true;
    this.enEsperaCaptura = false;
    this.habilitarGrabar = false;
    this.huellaEnrolamientoUtil.imagenCapturada = null;
  }

  capturarHuellaEnrolamiento() {
    this.enEsperaCaptura = true;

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

  abrirDialogoVerificar() {
    this.mcampos.nombre = null;
    this.mcampos.cdedo = null;
    this.imagenCapturadaVerifica = null;
    this.enEsperaCaptura = false;
    this.habilitarGrabar = true;
    this.mostrarDialogoVerificar = true;
    // this.huellaCapturarUtil.imagenCapturada = null;
    if (!this.huellaCapturarUtil.conectado) {
      this.huellaCapturarUtil.conectar();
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

    this.appService.dtoServicios.ejecutarRestMantenimiento(metadataMantenimiento, { tabindex: this.tabindex, absoluteurl: environment.ZIMA_BIOMETRIA_API + '/huelladigital/verificar' }).subscribe(
      resp => {
        this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false });

        if (resp.cod == 'OK') {
          if (resp.resultadohuella) {
            this.mostrarMensajeSuccess('HUELLA VALIDADA!: ' + resp.nombre);
            this.mcampos.nombre = resp.nombre;
            this.mcampos.cdedo = resp.cdedo;
            this.habilitarGrabar = false;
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

  public activarHuella(cpersona: number): void {
    if (this.estaVacio(this.mcampos.ip)) {
      return this.mostrarMensajeError("TIENE QUE REALIZAR EL PROCESO DE COMPROBACION ANTES DE ACTIVAR LAS HUELLAS");
    }
    const metadataMantenimiento: any = new Object();
    metadataMantenimiento.cmoduloorigen = this.mod;
    metadataMantenimiento.ctransaccionorigen = this.tran;
    metadataMantenimiento.cpersona = cpersona;
    metadataMantenimiento.iphuella = this.mcampos.ip;
    metadataMantenimiento.cusuariovalida = this.appService.dtoServicios.mradicacion.cusuario;

    this.appService.dtoServicios.ejecutarRestMantenimiento(metadataMantenimiento, { tabindex: this.tabindex, absoluteurl: environment.ZIMA_BIOMETRIA_API + '/huelladigital/activar' }).subscribe(
      resp => {
        this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false });

        if (resp.cod == 'OK') {
          if (resp.resultadohuella) {
            this.mostrarMensajeSuccess('HUELLA ACTIVADA!: ' + resp.nombre);
            this.activohuella = true;
            this.irActivacionCuentas = true;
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
        if (item.pk.codigo == 'BIO_NUM_CAPTURAS') {
          this.huellaEnrolamientoUtil.numeroTemplates = item.numero;
        }
      });
    }
  }
}
