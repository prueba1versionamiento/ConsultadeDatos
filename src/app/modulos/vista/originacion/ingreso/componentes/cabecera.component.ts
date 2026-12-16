import { SolicitudDatosComponent } from './../submodulos/solicituddatos/componentes/_solicitudDatos.component';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SolicitudComponent } from '../submodulos/_solicitud.component';
import { CondicionGiroComponent } from '../submodulos/condicionesgiro/componentes/_condicionesGiro.component';
import { FirmantesComponent } from '../submodulos/firmantes/componentes/_firmantes.component';

import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { AcumulacionComponent } from '../submodulos/acumulacion/componentes/_acumulacion.component';
import { ConfirmationService } from 'primeng/api';
import { PersonasRelacionComponent } from './../submodulos/personasrelacion/componentes/_personasRelacion.component';
import { environment } from 'src/environments/environment';
import { FirmantesTratamientoDatosComponent } from '../submodulos/firmantestratamientodatos/componentes/_firmantestratamientodatos.component';
import { ValidadorHuellaTramitesComponent } from '@cima/modulos/biometria/huella/util/validadorhuellatramites/validadorHuellaTramites.component';
import { ValidacionListasNegrasComponent } from '@cima/util/shared/componentes/validacionListasNegras.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { PerfilTransaccionalComponent } from '../submodulos/perfiltransaccional/_perfilTransaccional.component';
import { BeneficiarioFinalComponent } from '../submodulos/beneficiariofinal/_beneficiarioFinal.component';
import { OrigenFondosComponent } from '../submodulos/origenfondos/_origenFondos.component';

const CTIPOINSTRUCCIONINDIVIDUAL = 1;
@Component({
  selector: 'app-cabecera',
  templateUrl: 'cabecera.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent, FirmantesComponent, CondicionGiroComponent, AcumulacionComponent, ValidadorHuellaTramitesComponent,
    SolicitudDatosComponent, FirmantesTratamientoDatosComponent, PersonasRelacionComponent, SolicitudComponent, PerfilTransaccionalComponent, BeneficiarioFinalComponent, OrigenFondosComponent],
})
export class CabeceraComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;

  @ViewChild(SolicitudComponent, { static: true })
  solicitudComponente: SolicitudComponent;

  @ViewChild(CondicionGiroComponent, { static: true })
  condicionGiroComponent: CondicionGiroComponent;

  @ViewChild(FirmantesComponent, { static: true })
  firmantesComponent: FirmantesComponent;

  @ViewChild(PersonasRelacionComponent, { static: true })
  personasRelacionComponent: PersonasRelacionComponent;

  @ViewChild(AcumulacionComponent, { static: true })
  acumulacionComponent: AcumulacionComponent;

  @ViewChild(SolicitudDatosComponent, { static: true })
  datos: SolicitudDatosComponent;

  @ViewChild(ValidadorHuellaTramitesComponent, { static: true })
  validaHuellaTramiteComponent: ValidadorHuellaTramitesComponent;

  @ViewChild(FirmantesTratamientoDatosComponent, { static: true })
  firmanteTratamientoDatosComponent: FirmantesTratamientoDatosComponent;

  @ViewChild(ValidacionListasNegrasComponent, { static: true })
  private validalistasnegras: ValidacionListasNegrasComponent;

  @ViewChild(PerfilTransaccionalComponent, { static: false })
  private perfilTransaccional: PerfilTransaccionalComponent;

  @ViewChild(BeneficiarioFinalComponent, { static: false })
  private beneficiarioFinal: BeneficiarioFinalComponent;

  @ViewChild(OrigenFondosComponent, { static: false })
  private origenFondos: OrigenFondosComponent;

  public listasnegras: any = [];
  public listaacumulacion: any = [];
  private csolicitud = 0;
  public mostrarTabs: boolean = true;
  public mostrarTabPerfil: boolean = true;
  public mostrarTabBeneficiario: boolean = true;
  public mostrarTabOrigenFondos: boolean = true;
  public essimulacion: boolean = false;
  public lregistroaux: any;
  public accionrealizada: any;
  public mostrarTabTratamientoDatos: boolean = true;
  public digitalizarDocumentos: boolean = false;

  constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
    super(router, appService, 'ABSTRACT', 'SOLICITUDVISTA', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
    this.consultarCatalogos();
  }

  selectRegistro(registro: any) {
    // No existe para el padre
  }

  crearNuevo() {
    // No existe para el padre
  }

  actualizar() {
    // No existe para el padre
  }

  eliminar() {
    // No existe para el padre
  }

  cancelar() {
    // No existe para el padre
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta() {
    this.lconsulta = [];
    this.fijarFiltrosConsulta();
    // Consulta datos.
    const consultaSoli = this.solicitudComponente.crearDtoConsulta();
    this.addConsultaPorAlias(this.solicitudComponente.alias, consultaSoli);

    const consultaCondGiro = this.condicionGiroComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.condicionGiroComponent.alias, consultaCondGiro);

    const consultaFirmante = this.firmantesComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.firmantesComponent.alias, consultaFirmante);

    const consultaAcumulacion = this.acumulacionComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.acumulacionComponent.alias, consultaAcumulacion);

    const conPerRelacion = this.personasRelacionComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.personasRelacionComponent.alias, conPerRelacion);

    const conDatos = this.datos.crearDtoConsulta();
    this.addConsultaPorAlias(this.datos.alias, conDatos);
  }

  private fijarFiltrosConsulta() {
    this.solicitudComponente.fijarFiltrosConsulta(this.mcampos.csolicitud);
    this.condicionGiroComponent.fijarFiltrosConsulta(this.mcampos.csolicitud);
    this.firmantesComponent.fijarFiltrosConsulta(this.mcampos.csolicitud);
    this.acumulacionComponent.fijarFiltrosConsulta(this.mcampos.csolicitud);

    this.personasRelacionComponent.mfiltros.pk_csolicitud = this.csolicitud;
    this.personasRelacionComponent.fijarFiltrosConsulta();

    this.datos.fijarFiltrosConsulta();
  }

  validaFiltrosConsulta(): boolean {
    return this.solicitudComponente.validaFiltrosRequeridos() && this.personasRelacionComponent.validaFiltrosRequeridos()
      && this.datos.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    this.solicitudComponente.postQuery(resp);
    this.condicionGiroComponent.postQuery(resp);
    this.firmantesComponent.postQuery(resp);
    this.acumulacionComponent.postQuery(resp);
    this.personasRelacionComponent.postQuery(resp);
    this.datos.postQuery(resp);

    if (!this.estaVacio(this.solicitudComponente.registro.pk)) {
      this.solicitudComponente.desabilita = true;
    } else {
      this.solicitudComponente.desabilita = false;


    }
  }
  private grabarSolicitudSinDigitalizacion(): void {
    this.validar(false);
    const rqCMantenimiento: any = new Object();
    rqCMantenimiento.CODMODULOORIGEN = this.mod;
    rqCMantenimiento.CODTRANSACCIONORIGEN = this.tran;
    rqCMantenimiento.cmodulo = '5';
    rqCMantenimiento.ctransaccion = '1069';
    rqCMantenimiento.cpersona = !this.estaVacio(this.solicitudComponente.registro.cpersona) ? this.solicitudComponente.registro.cpersona : this.solicitudComponente.mcampos.cpersona;

    this.appService.dtoServicios.ejecutarRestMantenimiento(rqCMantenimiento, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe({
        next: (resp) => {
          this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
          if (resp.cod === 'OK') {
            if (!this.estaVacio(resp.TVISSOLICITUDSINDIGITALIZACION)) {
              this.mostrarMensajeSuccess('SE HA GENERADO UN REQUERIMIENTO PARA LA AUTORIZACIÓN DE LA SOLICITUD SIN DIGITALIZACIÓN.');
              return;
            } else if (resp.estavigente) {
              this.grabarPrimeroHuellas();
            }
          }
        },
        error: (error) => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        }
      });
  }


  verificarDigitalizacion() {
    if (this.solicitudComponente.tipopersona === 'N' && this.solicitudComponente.esmayoredad) {
      if (!this.solicitudComponente.registro.firmadigital && !this.solicitudComponente.cUsuarioAutorizado) {
        this.grabarSolicitudSinDigitalizacion();
        return;
      }
    }
    this.grabarPrimeroHuellas();

  }


  // Fin CONSULTA *********************
  public grabarPrimeroHuellas() {
    if (this.solicitudComponente.registro.manejahuella) {
      if (this.solicitudComponente.registro.manejahuella && this.firmantesComponent.enrolaHuella.huellaValida) {
        this.firmantesComponent.enrolaHuella.activarHuellaAntesGrabar(this.componentehijo);
      } else {
        return this.mostrarMensajeError('DEBE REALIZAR LA VALIDACIÓN DE HUELLA DIGITAL DE TODOS LOS FIRMANTES');
      }
    } else {
      this.grabar();
    }
  }

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    if (!this.validar(false)) {
      return;
    }
    this.essimulacion = false;
    this.rqMantenimiento.ctransaccion = this.tran; // Fija la transaccion original para aprobar la solicitud.

    if (this.solicitudComponente.registro.cpersona === undefined) {
      this.solicitudComponente.registro.cpersona = this.solicitudComponente.mcampos.cpersona;
    }

    if (!this.firmantesComponent.validarFirmates(this.solicitudComponente.mcampos.cpersona, this.condicionGiroComponent.registro.ctipoinstruccion)) {
      return;
    }

    if (this.solicitudComponente.registro.manejahuella && !this.firmantesComponent.enrolaHuella.huellaValida) {
      this.mostrarMensajeError('DEBE REALIZAR LA VALIDACIÓN DE HUELLA DIGITAL DE TODOS LOS FIRMANTES');
      return;
    }

    //POR REQUERIMIENTO 24975 VALIDACION DE HUELLA DESPUES DE VALIDACIONES PRINCIPALES
    if (!this.validaHuellaTramiteComponent.pasaValidaciones()) return;

    if (!this.mostrarTabPerfil && !this.mostrarTabBeneficiario) {
      this.perfilTransaccional.mcampos.csolicitud = this.mcampos.csolicitud;
      this.perfilTransaccional.agregarDatos();
      this.beneficiarioFinal.agregarDatos();
    }

    if (!this.mostrarTabOrigenFondos) {
      this.origenFondos.mcampos.csolicitud = this.mcampos.csolicitud;
      this.origenFondos.agregarDatos();
    }


    this.lmantenimiento = []; // Encerar Mantenimiento
    this.rqMantenimiento.csolicitud = this.mcampos.csolicitud;
    this.rqMantenimiento.essimulacion = this.essimulacion;
    super.addMantenimientoPorAlias(this.solicitudComponente.alias, this.solicitudComponente.getMantenimiento(1));
    super.addMantenimientoPorAlias(this.condicionGiroComponent.alias, this.condicionGiroComponent.getMantenimiento(2));
    super.addMantenimientoPorAlias(this.firmantesComponent.alias, this.firmantesComponent.getMantenimiento(3));
    super.addMantenimientoPorAlias(this.acumulacionComponent.alias, this.acumulacionComponent.getMantenimiento(4));
    super.addMantenimientoPorAlias(this.personasRelacionComponent.alias, this.personasRelacionComponent.getMantenimiento(5));
    super.addMantenimientoPorAlias(this.datos.alias, this.datos.getMantenimiento(6));

    if (!this.mostrarTabPerfil && !this.mostrarTabBeneficiario) {
      super.addMantenimientoPorAlias(this.perfilTransaccional.alias, this.perfilTransaccional.getMantenimiento(7));
    }

    if (!this.mostrarTabOrigenFondos) {
      super.addMantenimientoPorAlias(this.origenFondos.alias, this.origenFondos.getMantenimiento(8));
    }


    super.grabar({ baseurl: environment.ZIMA_TRAMITES_API });
  }

  simular(): void {
    this.essimulacion = true;
    this.solicitudComponente.actualizar();
    this.condicionGiroComponent.actualizar();
    this.acumulacionComponent.actualizar();

    if (!this.validar(true)) {
      return;
    }
    this.rqMantenimiento.ctransaccion = this.tran; // Fija la transaccion original para aprobar la solicitud.

    if (this.solicitudComponente.registro.cpersona === undefined) {
      this.solicitudComponente.registro.cpersona = this.solicitudComponente.mcampos.cpersona;
    }

    this.lmantenimiento = []; // Encerar Mantenimiento
    this.rqMantenimiento.csolicitud = this.mcampos.csolicitud;
    this.rqMantenimiento.essimulacion = this.essimulacion;

    super.addMantenimientoPorAlias(this.solicitudComponente.alias, this.solicitudComponente.getMantenimiento(1));
    super.addMantenimientoPorAlias(this.condicionGiroComponent.alias, this.condicionGiroComponent.getMantenimiento(2));
    super.addMantenimientoPorAlias(this.acumulacionComponent.alias, this.acumulacionComponent.getMantenimiento(4));

    super.grabar({ baseurl: environment.ZIMA_TRAMITES_API });
  }

  private validar(essimulacion: boolean) {
    let resultado = this.firmanteTratamientoDatosComponent.validarListaTratamientoDatos();
    if (resultado != "") {
      this.mostrarMensajeError(`LA PERSONA CON CÉDULA ${resultado} NO TIENE LA AUTORIZACIÓN DE TRATAMIENTO DE DATOS. COMPLETE Y CONTINUE CON EL PROCESO.`);
      this.mostrarTabTratamientoDatos = false;
      return false;
    }

    if (this.solicitudComponente.lregistros.length === 0) {
      this.mostrarMensajeError('INGRESE DATOS DE LA SOLICITUD');
      return false;
    }
    if (this.solicitudComponente.mcampos.cpersona === undefined) {
      this.mostrarMensajeError('INGRESE DATOS DEl TIUTULAR DE LA SOLICITUD');
      return false;
    }
    if (!essimulacion && this.firmantesComponent.lregistros.length === 0) {
      this.mostrarMensajeError('FIRMANTES REQUERIDOS');
      return false;
    }
    if (!essimulacion && this.solicitudComponente.tipopersona === 'N' && !this.solicitudComponente.esmayoredad && !this.personasRelacionComponent.tieneTutor()) {
      this.mostrarMensajeError('TUTORES REQUERIDOS');
      return false;
    }

    if (this.solicitudComponente.registro.cusuarioejecutivo === undefined || this.solicitudComponente.registro.cusuarioejecutivo === null || this.solicitudComponente.registro.cusuarioejecutivo === "") {
      this.mostrarMensajeError("SELECCIONE UN USUARIO EJECUTIVO");
      return false;
    }

    if (this.solicitudComponente.mcampos.escuentaacumulacion) {
      if (this.acumulacionComponent.registro.mesespactados <= 1) {
        this.mostrarMensajeError('CUOTAS DEL AHORRO PROGRAMADO TIENE QUE SER MAYOR A 1');
        return false;
      }
      if (!this.estaVacio(this.solicitudComponente.mcampos.mincuotasacum) && this.acumulacionComponent.registro.mesespactados < this.solicitudComponente.mcampos.mincuotasacum) {
        this.mostrarMensajeError('CUOTAS DEL AHORRO PROGRAMADO NO PUEDE SER MENOR A: ' + this.solicitudComponente.mcampos.mincuotasacum);
        return false;
      }
      if (!(this.solicitudComponente.cproductoseleccionado === this.solicitudComponente.cproducto && this.solicitudComponente.ctipoproductoseleccionado === this.solicitudComponente.ctipoproducto)) {
        if (!this.acumulacionComponent.registro.cancelacionencuenta && !this.acumulacionComponent.registro.renovable) {
          super.mostrarMensajeError('SELECCIONE CANCELACIÓN DE CUENTA O RENOVABLE');
          return false;
        }
      }

      if (!(this.solicitudComponente.cproductoseleccionado === this.solicitudComponente.cproducto && this.solicitudComponente.ctipoproductoseleccionado === this.solicitudComponente.ctipoproducto)) {
        if (this.estaVacio(this.acumulacionComponent.registro.coperaciondebitoopagao)) {
          this.mostrarMensajeError('OPERACIÓN DE DÉBITO REQUERIDO');
          return false;
        }
      }
    }
    if (!this.mostrarTabPerfil && !this.mostrarTabBeneficiario) {

      let evaluarerrores = this.perfilTransaccional.validarFormPerfilTransaccional();
      if (!this.estaVacio(evaluarerrores)) {
        this.mostrarMensajeError(evaluarerrores);
        return false;
      }

      let beneficiarioFinal = this.beneficiarioFinal.validarFormBeneficiario();
      if (!this.estaVacio(beneficiarioFinal)) {
        this.mostrarMensajeError(beneficiarioFinal);
        return false;
      }
    }

    if (!this.mostrarTabOrigenFondos) {
      let evaluaerrores = this.origenFondos.validarFormOrigenFondos();
      if (!this.estaVacio(evaluaerrores)) {
        this.mostrarMensajeError(evaluaerrores);
        return false;
      }
    }

    //this.mostrarTabs = false;
    return true;
  }
  public crearDtoMantenimiento() {
    // No existe para el padre
  }

  public postCommit(resp: any) {
    this.solicitudComponente.postCommit(resp);
    if (this.grabo) {
      this.solicitudComponente.vertabla = true;
      this.solicitudComponente.desabilita = true;
      this.listaacumulacion = resp.lcotasacum;
    }

    if (this.essimulacion) {
      this.grabo = false;
      return; // En simulaciones no hacer nada mas.
    }
    this.solicitudComponente.postCommit(resp, this.getDtoMantenimiento(this.solicitudComponente.alias));
    this.condicionGiroComponent.postCommit(resp, this.getDtoMantenimiento(this.condicionGiroComponent.alias));
    this.firmantesComponent.postCommit(resp, this.getDtoMantenimiento(this.firmantesComponent.alias));
    this.acumulacionComponent.postCommit(resp, this.getDtoMantenimiento(this.acumulacionComponent.alias));
    this.personasRelacionComponent.postCommit(resp, this.getDtoMantenimiento(this.personasRelacionComponent.alias));
    this.datos.postCommit(resp, this.getDtoMantenimiento(this.datos.alias));


    if (resp.csolicitud) {
      this.mcampos.csolicitud = resp.csolicitud;
    }

    this.listasnegras = [];
    if (!this.estaVacio(resp.LISTASNEGRAS)) {
      this.listasnegras = resp.LISTASNEGRAS;
      this.validalistasnegras.validarlistas(resp);
    }
  }


  registrarVerificacionListasNegras(event: any): void {
    this.lmantenimiento = [];
    super.addMantenimientoPorAlias(this.firmantesComponent.alias, this.firmantesComponent.getMantenimiento(5));
    // super.addMantenimientoPorAlias(this.personasRelacionComponent.alias, this.personasRelacionComponent.getMantenimiento(6));

    this.rqMantenimiento.cmodulo = 5;
    this.rqMantenimiento.ctransaccion = 415;
    this.rqMantenimiento.cpersona = this.solicitudComponente.mcampos.cpersona;

    this.validalistasnegras.cargarMantenimiento(event, this.rqMantenimiento);
    super.grabar();
  }

  /**Muestra lov de personas */
  mostrarLovPersonas(): void {
    this.lovPersonas.rqConsulta.retornamayoredad = true;
    this.lovPersonas.consultaAlertasFatca = true;
    this.lovPersonas.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovPersonaSelec(reg: any): void {
    if (reg.registro !== undefined) {

      //DOCUMENTOS DIGITALES SOLO PARA PERSONA NATURAL Y MAYORES DE EDAD
      if (reg.registro.tp === 'J' || !reg.registro.esmayordeedad) {
        reg.registro.firmadigital = false;
      } else {
        //REQUERIMIENTO 21735 SIEMPRE DEBE MARCAR DIG
        reg.registro.firmadigital = true;
      }

      //PARAMETRIZACION
      if (!this.digitalizarDocumentos) {
        reg.registro.firmadigital = false;
      }

      this.validaHuellaTramiteComponent.fijarDatosPersona(reg.registro);
      this.solicitudComponente.mcampos.cpersona = reg.registro.cpersona;
      this.solicitudComponente.mcampos.nombre = reg.registro.nombre;
      this.solicitudComponente.mcampos.identificacion = reg.registro.identificacion;
      this.solicitudComponente.registro.nombre = reg.registro.nombre;
      this.solicitudComponente.registro.mdatos.identificacion = reg.registro.identificacion;
      this.solicitudComponente.esmayoredad = reg.registro.esmayordeedad;
      this.solicitudComponente.tipopersona = reg.registro.tp;
      this.solicitudComponente.registro.firmadigital = reg.registro.firmadigital;
      this.solicitudComponente.mcampos.edad = reg.registro.edad;
      this.firmantesComponent.tipopersona = reg.registro.tp;

      this.personasRelacionComponent.esmayoredad = reg.registro.esmayordeedad;
      this.personasRelacionComponent.mcampos.cpersona = reg.registro.cpersona;
      this.personasRelacionComponent.tipopersona = reg.registro.tp;

      this.solicitudComponente.consultaProducto();
      this.consultarTieneCertificadosAportacion();
      this.firmantesComponent.crearFirmaTitular(reg);


      if (!this.personasRelacionComponent.esmayoredad) {
        this.condicionGiroComponent.registro.ctipoinstruccion = CTIPOINSTRUCCIONINDIVIDUAL;
      }
    }
  }




  public consultarTieneCertificadosAportacion() {
    super.limpiarMensajes();

    const rqConsulta: any = new Object();
    rqConsulta.grabarlog = '0';
    rqConsulta.CODIGOCONSULTA = 'VALIDACERTIFICADOSAPORTACION';
    rqConsulta.cpersona = this.solicitudComponente.mcampos.cpersona;

    this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe(
        resp => {
          this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
          if (resp.cod !== 'OK') {
            return;
          }
          this.solicitudComponente.tienecertaportacion = resp.tienecertaportacion;
        },
        error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        });
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const cSuc = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', { visible: '1' }, {});
    cSuc.cantidad = 100;
    this.addConsultaCatalogos('SUCURSAL', cSuc, this.solicitudComponente.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

    const cAge = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
    cAge.cantidad = 1000;
    this.addConsultaCatalogos('AGENCIA', cAge, this.solicitudComponente.lagenciastotal, this.llenarAgencia, '', this.componentehijo);

    const cTipoFir = super.crearConsulta('TvisTipoFirma', 'Y', 't.nombre', {}, {});
    this.addConsultaCatalogos('TIPOFIRMA', cTipoFir, this.firmantesComponent.ltipofirma, super.llenaListaCatalogo, 'pk');

    const cCondGir = super.crearConsulta('TvisTipoInstruccionGiro', 'Y', 't.nombre', {}, {});
    this.addConsultaCatalogos('CONDICIONGIRO', cCondGir, this.solicitudComponente.ltipocondiciongiro, super.llenaListaCatalogo, 'pk');

    const cMon = super.crearConsulta('TgenMoneda', 'Y', 't.nombre', {}, {});
    this.addConsultaCatalogos('MONEDA', cMon, this.solicitudComponente.lmoneda, super.llenaListaCatalogo, 'pk');

    const consultaRel = super.crearConsulta('TplaRelacionPersona', 'Y', 't.nombre', {}, {});
    consultaRel.cantidad = 100;
    this.addConsultaCatalogos('PERSONASRELACION', consultaRel, this.personasRelacionComponent.lrelacion, super.llenaListaCatalogo, 'pk');

    const cMotinv = super.crearConsulta('TvisMotivoInversion', 'Y', 't.nombre', {}, {});
    cMotinv.cantidad = 100;
    this.addConsultaCatalogos('MOTIVOINV', cMotinv, this.acumulacionComponent.lmotivoinversion, super.llenaListaCatalogo, 'pk');

    //PARAMETRIZACION DIGITALIZACION DE DOCUMENTOS
    const mfiltrespParametros = {
      "pk_codigo": "in ('DIGITALIZAR_DOCUMENTOS','VALIDA_CONTROL_EDAD_HUELLA','CPROD_CUENTA_FIRMA')"
    };

    const consultaDigDocumentos = super.crearConsulta('TvisParametros', 'Y', 't.nombre', null, mfiltrespParametros, null);
    this.addConsultaCatalogos('TVISPARAMETROS', consultaDigDocumentos, null, null);

    const tipoTran = super.crearConsulta('TvisTipoTransaccion', 'Y', 't.nombre', { activo: true }, {});
    tipoTran.cantidad = 100;
    this.addConsultaCatalogos('TVISTIPOTRAN', tipoTran, null, null);

    const canalTran = super.crearConsulta('TvisCanalTransaccional', 'Y', 't.nombre', { activo: true }, {});
    canalTran.cantidad = 100;
    this.addConsultaCatalogos('TVISCANALTRAN', canalTran, null, null);

    const consTipoVinc = super.crearConsulta('TperTipoVinculacion', 'Y', 't.nombre', {}, {}, { esvinculacionfamiliar: true });
    consTipoVinc.cantidad = 100;
    this.addConsultaCatalogos('TIPOVINFAMILIAR', consTipoVinc, this.beneficiarioFinal.ltipovinculacion, super.llenaListaCatalogo, 'pk');

    const origenf = super.crearConsulta('TvisOrigenFondos', 'Y', 't.nombre', { activo: true }, {});
    tipoTran.cantidad = 100;
    this.addConsultaCatalogos('TVISORIGENFONDOS', origenf, null, null);

    this.ejecutarConsultaCatalogos();
  }

  public llenarTipoProducto(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
    this.componentehijo.solicitudComponente.ltipoproductototal = pListaResp;
  }

  public llenarAgencia(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
    this.componentehijo.solicitudComponente.lagenciastotal = pListaResp;
  }

  postQueryCatalogos(resp) {
    let lparams = resp.TVISPARAMETROS;
    if (lparams) {
      lparams.forEach(item => {

        if (item.pk.codigo == 'DIGITALIZAR_DOCUMENTOS') {
          this.digitalizarDocumentos = (item.texto === 'true') ? true : false;
        }

        if (item.pk.codigo == 'VALIDA_CONTROL_EDAD_HUELLA') {
          this.solicitudComponente.controlEdad = (item.texto === 'true') ? true : false;
          this.firmantesComponent.enrolaHuella.controlEdad = (item.texto === 'true') ? true : false;
        }

        if (item.pk.codigo == 'CPROD_CUENTA_FIRMA') {
          const [cproducto, tipofirma] = item.texto.split('-').map(Number);
          this.solicitudComponente.cproductoProgramado = cproducto;
          this.solicitudComponente.codfirma = tipofirma;
        }

      });
    }

    let ltipotran = resp.TVISTIPOTRAN;
    if (!this.estaVacio(ltipotran)) {
      this.perfilTransaccional.creasListaTipoTran(ltipotran);
    }

    let lcanaltran = resp.TVISCANALTRAN;
    if (!this.estaVacio(lcanaltran)) {
      this.perfilTransaccional.creasListaCanalTran(lcanaltran);
    }

    let lorigenfondos = resp.TVISORIGENFONDOS;
    if (!this.estaVacio(lorigenfondos)) {
      this.origenFondos.creasListaOrigenFondos(lorigenfondos);
    }


  }




  /**
 * Actualiza los registros en respuesta al evento emitido por el componente hijo firmantes.
 */
  actualizarRegistroAuxiliar(lregistroauxevent: any) {
    this.lregistroaux = lregistroauxevent;
  }


  cambioEstadoFirma(event: any) {
    this.validaHuellaTramiteComponent.cambioEstadoHuella(event);
  }


  agregarCotitular(event: any) {
    if ('cotitular' in event.reg && event.reg.cotitular) {
      const persona = this.personasRelacionComponent.lregistros?.find(src => src.pk.cpersona === event.reg.cpersona);
      if (!persona && !event.eliminar) {
        this.personasRelacionComponent.crearNuevoCotitularFirma(event.reg);
        return;
      }

      if (persona && event.eliminar) {
        this.personasRelacionComponent.eliminarCotitularFirma(persona);
        return;
      }
    }
  }



}
