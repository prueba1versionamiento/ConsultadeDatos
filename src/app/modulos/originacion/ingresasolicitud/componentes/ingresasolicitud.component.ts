import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';

import { GeoLocationService } from '../../mapaoriginacion/services/location-service.service';

import { LovPersonasComponent } from '../../lov/personatmp/lov.personas.component';
import { SelectItem } from 'primeng/api';
import { TablaAmortizacionComponent as TablaPlazo } from '../../../plazo/originacion/solicitudsimulacion/tab/tablaamortizacion/componentes/_tablaAmortizacion.component';
import { TablaAmortizacionComponent as TablaCredito } from '../../../cartera/originacion/solicitudingreso/submodulos/tablaamortizacion/componentes/_tablaAmortizacion.component';
import { FormularioSimulacionCreditoComponent } from '../../simulador/credito/components/formulario-simulacion/formulario-simulacion-credito.component';
import { DatosTabla, Producto, Persona, RegistroSeleccionado, TipoEventoTablaAmortizacion, TipoSimulacion } from '../../interfaces/ingresa-solicitud.interface';
import { FormularioSimulacionPlazoComponent } from '../../simulador/plazo/components/formulario-simulacion-plazo/formulario-simulacion-plazo.component';
import { InformacionGeneralComponent } from '../../ingresopersonatemporal/componentes/_informacionGeneral.component';
import { PersonaTemporalDireccion } from '../../ingresopersonatemporal/componentes/direccionPersona.component';
import { ConfirmationService } from "primeng/api";
import { LovPromotorComponent } from '@cima/modulos/vista/lov/promotor/componentes/lov.promotor.component';
import { LovUsuariosOriginacionComponent } from '../../lov/usuarios/lov.usuarios.component';
import { JasperComponent } from '../../../../util/componentes/jasper/componentes/jasper.component';
import { ActividadComponente } from '../../components/actividad/actividad.component';
import { ProcesoHijo } from '../../interfaces/seguimiento.interface';
import { validarEmail } from '../../helpers/Validators';
import { InformacionJuridicaGeneralComponent } from '../../ingresopersonatemporal/componentes/_informacionJuridicaGeneral.component';
import { environment } from 'src/environments/environment';
import { Message } from '@cima/libreria/Message';
import { v4 as uuidv4 } from 'uuid';
import { AccordionModule } from 'primeng/accordion';
import { ConfirmDialogModule } from "primeng/confirmdialog";
import { DividerModule } from "primeng/divider";
import { CardModule } from 'primeng/card';
import { PickListModule } from "primeng/picklist";
import { ButtonScrollModule } from '@cima/util/button-scroll/button-scroll.module';
import { JasperModule } from '../../../../util/componentes/jasper/jasper.module';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-ingresa-solicitud',
  templateUrl: 'ingresasolicitud.html',
  styleUrls: ['ingresasolicitud.scss'],
  providers: [ConfirmationService],
  standalone: true,
  imports: [SharedModule, FormularioSimulacionPlazoComponent, FormularioSimulacionCreditoComponent, AccordionModule, LovUsuariosOriginacionComponent, LovPersonasComponent, InformacionJuridicaGeneralComponent, PersonaTemporalDireccion, InformacionGeneralComponent,
    CardModule, ConfirmDialogModule, DividerModule, LovPromotorComponent, PickListModule, ButtonScrollModule, JasperModule, TableModule, ButtonModule, CommonModule],
})
export class IngresaSolicitudComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('infoGeneral', { static: true })
  private infoGeneralComponent: InformacionGeneralComponent;

  @ViewChild('infoJuridicaGeneral', { static: true })
  private infoJuridicaGeneralComponent: InformacionJuridicaGeneralComponent;

  @ViewChild('datosPersona', { static: true })
  private datosPersonaComponent: InformacionGeneralComponent;

  @ViewChild('datosPersonaJuridica', { static: true })
  private datosPersonaJuridicaComponent: InformacionJuridicaGeneralComponent;

  @ViewChild('dirDomicilioMain', { static: true })
  private dirDomicilioMainComponent: PersonaTemporalDireccion;

  @ViewChild('dirTrabajoMain', { static: true })
  private dirTrabajoMainComponent: PersonaTemporalDireccion;

  @ViewChild(LovPersonasComponent)
  private lovPersonas: LovPersonasComponent;

  @ViewChild(LovPromotorComponent, { static: false })
  private lovPromotor: LovPromotorComponent;

  @ViewChild(TablaPlazo, { static: true })
  tabPlazo: TablaPlazo;

  @ViewChild(TablaCredito)
  tabCredito: TablaCredito;

  @ViewChild('tblapagosPlazo', { static: false })
  public jasperPlazo: JasperComponent;

  @ViewChild('tblapagosCredito', { static: false })
  public jasperCredito: JasperComponent;


  /**Creditos */
  @ViewChild(FormularioSimulacionCreditoComponent)
  formSimulacioCredito: FormularioSimulacionCreditoComponent;
  /** Plazo */
  @ViewChild(FormularioSimulacionPlazoComponent)
  formSimulacionPlazo: FormularioSimulacionPlazoComponent

  @ViewChild(LovUsuariosOriginacionComponent, { static: true })
  public lovUsuariosGestor: LovUsuariosOriginacionComponent;
  /*********************** */

  private actividadComp: ActividadComponente;

  ltiposprocesos: SelectItem[] = [];

  seleccionadotipoproceso: number = 9;
  seleccionadotiposimulacion: number;

  displayResponsive: boolean = false;
  displayModalCredito: boolean = false;
  displayModalPlazo: boolean = false;
  displayModalPorCancelar: boolean = false;
  mostrarTabla: string;
  mostrarDialogoListaActProducto: boolean = false;
  collapsedListaProductos: boolean = true;
  seleccionadoPersona: Persona;
  seleccionadoPromotor: any;
  editableFormularioCredito: boolean = false;
  keyActProducto: string;
  mostrarActividadProducto: boolean = false;
  mostrarDetallesSolicitud: boolean = false;
  mostrarDatosGenerales: boolean = true;
  mostrarDirecciones: boolean = false;
  mostrarDialogoIngresoPersona: boolean = false;
  mostrarDialogoIngresoPersonaJuridica: boolean = false;

  direccionDomicilioColapsed: boolean = true;
  direccionTrabajoColapsed: boolean = true;
  detalleSimulacionCollapsed: boolean = true;


  simulacionCredito: TipoSimulacion = TipoSimulacion.CRE;
  simulacionPlazo: TipoSimulacion = TipoSimulacion.PLA;

  lproductos: Producto[] = [];
  lselectedproductos: Producto[] = [];
  today: Date = new Date();

  datosSimPlazo: any;

  //variables para la Simulacion de Credito
  datosSimCredito: any;
  fcredValorCuota: number;
  fcredGastosLiquidacion: number;
  fcredTasaInteres: number;
  fcredPlazo: number;
  fcredmtable: any[] = [];


  referenciaLocal: number[];

  esJuridica = true;

  esNatural = true;

  tipodepersona = 'N';

  lcredterminales: any[] = [];
  credterminalsel: any;
  expandedRows = {};

  esprospeccion: boolean;
  active: string[] = ['0', '1'];

  constructor(router: Router, appService: AppService, private locationService: GeoLocationService,
    private confirmationService: ConfirmationService) {
    super(router, appService, 'ToProceso', 'INGRESASOLICITUD', false);
    this.actividadComp = new ActividadComponente(router, appService);
    //this.obtenerPosition();
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros, this.route);
  }

  navegarPrincipio() {
    location.reload();
  }

  obtenerPosition(): void {
    this.locationService.getPosition().then(resp => {
      this.rqMantenimiento.latitud = resp.latitude;
      this.rqMantenimiento.longitud = resp.longitude;

      this.referenciaLocal = [resp.longitude, resp.latitude];
      return;
    }, err => {
      this.displayResponsive = true;
    })
  }

  postQueryCatalogos(resp: any) {
    this.infoGeneralComponent.registro.tipoidentificacdetalle = 'C';
    this.infoJuridicaGeneralComponent.registro.tipoidentificacdetalle = 'R';
    this.datosPersonaComponent.ltipoidentificacion = this.infoGeneralComponent.ltipoidentificacion;
    this.infoJuridicaGeneralComponent.ltipoidentificacionjuridica = this.infoGeneralComponent.ltipoidentificacion
      .filter(item => item.value === 'R')
      .map(item => ({ ...item }));
    this.datosPersonaJuridicaComponent.ltipoidentificacionjuridica = this.infoJuridicaGeneralComponent.ltipoidentificacionjuridica;
    const prospeccion = this.ltiposprocesos.find(proc => proc.label === 'PROSPECCIÓN');
    if (prospeccion) {
      this.seleccionadotipoproceso = prospeccion.value;
    }
  }

  ngAfterViewInit() {
    this.dirDomicilioMainComponent.alias = 'PERSONADIRECCIONDOMICILIO';
    this.dirTrabajoMainComponent.alias = 'PERSONADIRECCIONTRABAJO';
    this.formSimulacionPlazo.mod = this.mod;
    this.formSimulacionPlazo.tran = this.tran;
    this.consultarCatalogos();
  }

  public mostrarLovUsuariosGestores(): void {
    this.lovUsuariosGestor.showDialog();
  }

  public fijarLovUsuarioGestorSelected(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.cusuarioasesor = reg.registro.mdatos.cusuario;
      this.mcampos.nusuarioasesor = reg.registro.mdatos.npersona;
    }
  }

  mostarDialogoActProducto() {
    this.mostrarDialogoListaActProducto = true;
  }

  guardarPersonaTemporal() {
    this.lmantenimiento = [];
    if (!this.validarDatosPersonaTemporal()) return;
    super.addMantenimientoPorAlias(this.infoGeneralComponent.alias, this.infoGeneralComponent.crearDtoMantenimiento());
    this.rqMantenimiento.personatemporal = true;
    this.rqMantenimiento.tipodepersona = 'N';
    super.grabar();
  }

  guardarPersonaJuridicaTemporal() {
    this.lmantenimiento = [];
    if (!this.validarDatosPersonaJuridicaTemporal()) return;
    super.addMantenimientoPorAlias(this.infoJuridicaGeneralComponent.alias, this.infoJuridicaGeneralComponent.crearDtoMantenimiento());
    this.rqMantenimiento.personatemporal = true;
    this.rqMantenimiento.tipodepersona = 'J';
    super.grabar();
  }

  validarDatosPersonaTemporal() {
    if (!this.infoGeneralComponent.form.valid) {
      this.mostrarMensajeError("FALTAN LLENAR DATOS DE LA PERSONA");
      return false;
    }
    if (this.infoGeneralComponent.registro.email && this.infoGeneralComponent.registro.email !== '') {
      if (!validarEmail(this.infoGeneralComponent.registro.email)) {
        this.mostrarMensajeError("LA DIRECCIÓN DE CORREO ELECTRÓNICO TIENE UN FORMATO INCORRECTO");
        return false;
      }
    }

    return true;
  }

  validarDatosPersonaJuridicaTemporal() {
    if (!this.infoJuridicaGeneralComponent.form.valid) {
      this.mostrarMensajeError("FALTAN LLENAR DATOS DE LA PERSONA");
      return false;
    }
    if (this.infoJuridicaGeneralComponent.registro.email && this.infoJuridicaGeneralComponent.registro.email !== '') {
      if (!validarEmail(this.infoJuridicaGeneralComponent.registro.email)) {
        this.mostrarMensajeError("LA DIRECCIÓN DE CORREO ELECTRÓNICO TIENE UN FORMATO INCORRECTO");
        return false;
      }
    }

    return true;
  }

  public validarDatos(): boolean {
    return !!String(this.mcampos.email)
      .toLowerCase()
      .match(
        /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
      );
  }


  cancelar() {
    this.confirmationService.confirm({
      message: 'Se borrarán los datos ingresados, ¿Seguro quiere cancelar la operación?',
      header: 'Confirmación',
      icon: 'pi pi-exclamation-triangle',
      acceptIcon: 'pi pi-check',
      rejectIcon: 'pi pi-times',
      accept: () => {
        super.cancelar();
        this.limpiarDatosPersonaTemporal();
        this.mostrarDialogoIngresoPersona = false;
      }
    })
  }

  cancelarPersonaJuridica() {
    this.confirmationService.confirm({
      message: 'Se borrarán los datos ingresados, ¿Seguro quiere cancelar la operación?',
      header: 'Confirmación',
      icon: 'pi pi-exclamation-triangle',
      acceptIcon: 'pi pi-check',
      rejectIcon: 'pi pi-times',
      accept: () => {
        super.cancelar();
        this.limpiarDatosPersonaJuridicaTemporal();
        this.mostrarDialogoIngresoPersonaJuridica = false;
      }
    })
  }

  guardarDatosSimPlazo(): void {
    const registrojson = JSON.stringify(this.formSimulacionPlazo.solicitud.registro);
    this.datosSimPlazo = JSON.parse(registrojson);
    if (this.seleccionadoPersona) {
      this.selectDpfDefault();
    }
    this.cancelarSimPlazo();
  }

  cancelarSimPlazo(): void {
    if (!this.seleccionadoPersona) {
      this.formSimulacionPlazo.cancelar();
      this.formSimulacionPlazo.limpiarMensajes();
      this.lovPersonas.limpiarMensajes();
    }
    this.displayModalPlazo = false;
    this.limpiarMensajes();
    super.limpiarMensajes();
  }


  guardarDatosSimCredito(): void {
    const registrojson = JSON.stringify(this.formSimulacioCredito.registro);
    this.datosSimCredito = JSON.parse(registrojson);
    if (!this.estaVacio(this.datosSimCredito.cproducto) && !this.estaVacio(this.datosSimCredito.ctipoproducto) && Number(this.datosSimCredito.cproducto) === 2 && Number(this.datosSimCredito.ctipoproducto) === 3) {
      this.datosSimCredito.ctipovehiculo = this.formSimulacioCredito.mcampos.ctipovehiculo;
      this.datosSimCredito.montovalorcomercial = this.formSimulacioCredito.mcampos.montovalorcomercial;
      this.datosSimCredito.aniofabrica = this.formSimulacioCredito.mcampos.aniofabrica;
    }
    if (!this.estaVacio(this.datosSimCredito.cproducto) && !this.estaVacio(this.datosSimCredito.ctipoproducto) && Number(this.datosSimCredito.cproducto) === 1 && Number(this.datosSimCredito.ctipoproducto) === 11) {
      this.datosSimCredito.montoplazofijo = this.formSimulacioCredito.mcampos.montoplazofijo;
      this.datosSimCredito.tasaplazofijo = this.formSimulacioCredito.mcampos.tasaplazofijo;
    }
    if (this.seleccionadoPersona) {
      this.selectCreditoDefault();
    }
    this.cancelarSimCredito();
  }

  cancelarSimCredito(): void {
    if (!this.seleccionadoPersona) {
      this.formSimulacioCredito.cancelar();
      this.formSimulacioCredito.limpiarMensajes();
      this.lovPersonas.limpiarMensajes();
    }
    this.displayModalCredito = false;
    this.limpiarMensajes();
    super.limpiarMensajes();
  }

  private selectDpfDefault(): void {
    const dpf = this.lproductos.find(producto => producto.pk.cmodulo === 6 && producto.pk.cproducto === 1);
    if (dpf) {
      this.lproductos = this.lproductos.filter(producto => producto !== dpf);
      this.lselectedproductos = [...this.lselectedproductos, dpf];
    }
  }

  private selectCreditoDefault(): void {
    const credito = this.lproductos.find(producto => producto.pk.cmodulo === 7 && producto.pk.cproducto === 17);
    if (credito) {
      this.lproductos = this.lproductos.filter(producto => producto !== credito);
      this.lselectedproductos = [...this.lselectedproductos, credito];
    }
  }

  limpiarDatosPersonaTemporal() {
    this.infoGeneralComponent.resetDatos();
    this.infoGeneralComponent.limpiarMensajes();
    this.limpiarMensajes();
  }

  limpiarDatosPersonaJuridicaTemporal() {
    this.infoJuridicaGeneralComponent.resetDatos();
    this.infoJuridicaGeneralComponent.limpiarMensajes();
    this.limpiarMensajes();
  }

  public selectRegistro(registro: any) {
    // super.selectRegistro(registro);
  }

  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  crearDtoConsulta() {
    this.fijarFiltrosConsulta();
    this.rqConsulta.CODIGOCONSULTA = 'PERSONACONSULTAORIGINACION';
    this.rqConsulta.identificacion = this.seleccionadoPersona.identificacion;
    this.rqConsulta.pk_cpersona = this.seleccionadoPersona.cpersona;
    this.rqConsulta.tipodepersona = this.seleccionadoPersona.tipodepersona;
    const conDireccionDomicilio = this.dirDomicilioMainComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.dirDomicilioMainComponent.alias, conDireccionDomicilio);
    const conDireccionTrabajo = this.dirTrabajoMainComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.dirTrabajoMainComponent.alias, conDireccionTrabajo);
  }

  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    if (!this.validaFiltrosPorSeccion()) {
      return;
    }
    if (this.mcampos.fseguimiento && !this.validarFecha()) {
      this.cerrarAcordeon();
      this.mostrarDetallesSolicitud = true;
      return;
    }
    this.lregistros = [];
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    super.grabar();
  }

  public validaFiltrosPorSeccion() {
    if (!this.seleccionadoPersona) {
      this.mostrarMensajeError("PRIMERO DEBE SELECCIONAR UNA PERSONA");
      return false;
    }
    if (!this.datosPersonaComponent.form.valid && this.tipodepersona === 'N') {
      this.cerrarAcordeon();
      this.mostrarMensajeError("FALTAN LLENAR DATOS EN DATOS PERSONALES");
      this.mostrarDatosGenerales = true;
      return false;
    }

    if (!this.datosPersonaJuridicaComponent.form.valid && this.tipodepersona === 'J') {
      this.cerrarAcordeon();
      this.mostrarMensajeError("FALTAN LLENAR DATOS EN DATOS PERSONALES");
      this.mostrarDatosGenerales = true;
      return false;
    }

    if (this.lselectedproductos.length === 0) {
      this.cerrarAcordeon();
      this.mostrarMensajeError("DEBE SELECCIONAR AL MENOS UN PRODUCTO PARA REALIZAR LA TRANSACCIÓN");
      this.mostrarActividadProducto = true;
      return false;
    }
    return true;
  }

  public cerrarAcordeon() {
    this.mostrarActividadProducto = false;
    this.mostrarDetallesSolicitud = false;
    this.mostrarDatosGenerales = false;
    this.mostrarDirecciones = false;
    this.direccionDomicilioColapsed = true;
    this.direccionTrabajoColapsed = true;
    this.detalleSimulacionCollapsed = true;
  }

  public crearDtoMantenimiento() {
    this.cargarRqMantenimiento();

    if (this.mcampos.temporal) {
      if (!this.mcampos.domiciliotemporal) {
        this.dirDomicilioMainComponent.registro.actualizar = false;
        this.dirDomicilioMainComponent.registro.esnuevo = true;
      }
      if (!this.mcampos.trabajotemporal) {
        this.dirTrabajoMainComponent.registro.actualizar = false;
        this.dirTrabajoMainComponent.registro.esnuevo = true;
      }
    } else {
      if (this.tipodepersona === 'J') {
        this.datosPersonaJuridicaComponent.registro.actualizar = false;
        this.datosPersonaJuridicaComponent.registro.esnuevo = true;
      } else {
        this.datosPersonaComponent.registro.actualizar = false;
        this.datosPersonaComponent.registro.esnuevo = true;
      }
      this.dirTrabajoMainComponent.registro.actualizar = false;
      this.dirTrabajoMainComponent.registro.esnuevo = true;
      this.dirDomicilioMainComponent.registro.actualizar = false;
      this.dirDomicilioMainComponent.registro.esnuevo = true;
    }
    this.rqMantenimiento.FOTODOMICILIO = this.dirDomicilioMainComponent.obtenerArchivoFoto();
    this.rqMantenimiento.FOTOTRABAJO = this.dirTrabajoMainComponent.obtenerArchivoFoto();
    if (this.tipodepersona === 'J') {
      this.dirDomicilioMainComponent.entityBean = 'ToPersonaJuridicaDireccionTmp';
      this.dirTrabajoMainComponent.entityBean = 'ToPersonaJuridicaDireccionTmp';
      super.addMantenimientoPorAlias(this.datosPersonaJuridicaComponent.alias, this.datosPersonaJuridicaComponent.registro.esnuevo ? this.datosPersonaJuridicaComponent.crearDtoMantenimiento() : this.datosPersonaJuridicaComponent.getMantenimiento(1));
    } else {
      this.dirDomicilioMainComponent.entityBean = 'ToPersonaDireccionTmp';
      this.dirTrabajoMainComponent.entityBean = 'ToPersonaDireccionTmp';
      super.addMantenimientoPorAlias(this.datosPersonaComponent.alias, this.datosPersonaComponent.registro.esnuevo ? this.datosPersonaComponent.crearDtoMantenimiento() : this.datosPersonaComponent.getMantenimiento(1));
    }
    super.addMantenimientoPorAlias(this.dirDomicilioMainComponent.alias,
      this.dirDomicilioMainComponent.registro.esnuevo ? this.dirDomicilioMainComponent.crearDtoMantenimiento() : this.dirDomicilioMainComponent.getMantenimiento(2));
    super.addMantenimientoPorAlias(this.dirTrabajoMainComponent.alias,
      this.dirTrabajoMainComponent.registro.esnuevo ? this.dirTrabajoMainComponent.crearDtoMantenimiento() : this.dirTrabajoMainComponent.getMantenimiento(2));
    super.addMantenimientoPorAlias(this.alias, this.getMantenimiento(3));
    const procesos = this.crearProcesosHijos();
    const mantenimiento = this.actividadComp.crearDtoMantenimiento(procesos, 4);
    super.addMantenimientoPorAlias(this.actividadComp.alias, mantenimiento);
  }

  private validarFecha(): boolean {
    if (!this.mcampos.fseguimiento && !this.mcampos.horaseguimiento) return true;

    if (this.mcampos.fseguimiento && !this.mcampos.horaseguimiento) {
      this.mcampos.fseguimiento.setHours(0, 0, 0, 0);
      if (this.mcampos.fseguimiento.valueOf() == new Date().setHours(0, 0, 0, 0).valueOf()) {
        this.mostrarMensajeError("DEBE INGRESAR UNA HORA SI SE ELIGE LA FECHA ACTUAL");
        return false;
      }
    }

    if (!this.mcampos.horaseguimiento) return true;

    const horaSplitted = this.mcampos.horaseguimiento.split(':');
    if (horaSplitted.length < 2) {
      this.mostrarMensajeError("INGRESE UNA HORA VÁLIDA, DEBE CONTENER HORA Y MINUTO");
      return false;
    }

    const valid = /^([01][0-9]|2[0-3]):([0-5][0-9])$/.test(this.mcampos.horaseguimiento);

    if (!valid) {
      this.mostrarMensajeError("INGRESE UNA HORA VÁLIDA, EL FORMATO DEBE SER 24 HORAS");
      return false;
    }

    const dateSelected = new Date(this.mcampos.fseguimiento.getTime());

    const [hour] = horaSplitted;
    dateSelected.setHours(Number(hour));
    dateSelected.setMinutes(0);
    dateSelected.setSeconds(0);
    dateSelected.setMilliseconds(0);

    const currentDate = new Date();
    currentDate.setMinutes(0);
    currentDate.setSeconds(0);
    currentDate.setMilliseconds(0);

    if (dateSelected < currentDate) {
      this.mostrarMensajeError("INGRESE UNA HORA VÁLIDA, DEBE SER MAYOR O IGUAL A LA HORA ACTUAL");
      return false;
    }

    return true;
  }

  private crearProcesosHijos(): ProcesoHijo[] {
    return this.lselectedproductos.map<any>(prod => ({
      pk: { csolicitudproceso: null, secuencia: null },
      ctipoproceso: this.seleccionadotipoproceso,
      cestadoproceso: 1,
      cresultado: null,
      fproxseguimiento: this.crearFechaSeguimiento(),
      observacion: this.mcampos.observacion,
      cusuarioasesor: this.mcampos.cusuarioasesor ?? null
    }));
  }

  public cargarRqMantenimiento(): void {
    this.rqMantenimiento.personatemporal = false;
    this.rqMantenimiento.tipodepersona = this.tipodepersona;
    this.rqMantenimiento.temporal = this.mcampos.temporal;
    if (this.tipodepersona === 'J') {
      this.rqMantenimiento.c_pk_cpersona = this.datosPersonaJuridicaComponent.registro.pk.cpersona;
      this.rqMantenimiento.pk_ccompania = this.datosPersonaJuridicaComponent.registro.pk.ccompania;
    } else {
      this.rqMantenimiento.c_pk_cpersona = this.datosPersonaComponent.registro.pk.cpersona;
      this.rqMantenimiento.pk_ccompania = this.datosPersonaComponent.registro.pk.ccompania;
    }
    console.log('lselectedproductos', this.lselectedproductos.length);
    this.lselectedproductos.forEach(producto => {
      if (this.datosSimPlazo && producto.pk.cmodulo === 6 && producto.pk.cproducto === 1) {
        this.registro.cmoneda = this.datosSimPlazo.cmoneda;
        this.registro.cbasecalculo = this.datosSimPlazo.cbasecalculo;
        this.registro.cfrecuencia = this.datosSimPlazo.cfrecuecia;
        this.registro.cproductosim = this.datosSimPlazo.cproducto;
        this.registro.ctipoproductosim = this.datosSimPlazo.ctipoproducto;
        this.registro.ctabla = this.datosSimPlazo.ctabla;
        this.registro.monto = this.datosSimPlazo.monto;
        this.registro.interesanticipado = this.datosSimPlazo.interesanticipado;
        this.registro.plazo = Number(this.datosSimPlazo.plazo);
        this.registro.tasa = this.datosSimPlazo.tasa;
      }
      if (this.datosSimCredito && producto.pk.cmodulo === 7 && producto.pk.cproducto === 17) {
        this.registro.cmoneda = this.datosSimCredito.cmoneda;
        this.registro.cbasecalculo = this.datosSimCredito.cbasecalculo;
        this.registro.cfrecuencia = this.datosSimCredito.cfrecuecia;
        this.registro.cproductosim = this.datosSimCredito.cproducto;
        this.registro.ctipoproductosim = this.datosSimCredito.ctipoproducto;
        this.registro.ctabla = this.datosSimCredito.ctabla;
        this.registro.monto = this.datosSimCredito.montooriginal;
        this.registro.numerocuotas = this.datosSimCredito.numerocuotas;
        this.registro.plazo = this.fcredPlazo; //el plazo del credito traido en dias
        this.registro.tasa = this.datosSimCredito.tasa;
        this.registro.escalculosobresaldo = this.datosSimCredito.escalculosobresaldo;
        this.registro.firmaconcodeudor = this.datosSimCredito.firmaconcodeudor;
        if (!this.estaVacio(this.datosSimCredito.montoplazofijo)) {
          this.registro.montodpf = this.datosSimCredito.montoplazofijo.toFixed(2);
        }
        if (!this.estaVacio(this.datosSimCredito.tasaplazofijo)) {
          this.registro.tasadpf = this.datosSimCredito.tasaplazofijo.toFixed(2);
        }
        if (!this.estaVacio(this.datosSimCredito.montovalorcomercial) && !this.estaVacio(this.datosSimCredito.aniofabrica)
          && !this.estaVacio(this.datosSimCredito.ctipovehiculo)) {
          this.registro.montogarantia = this.datosSimCredito.montovalorcomercial.toFixed(2);
          this.registro.aniofabricacion = Number(this.datosSimCredito.aniofabrica);
          this.registro.tipovehiculo = Number(this.datosSimCredito.ctipovehiculo);
        }
        if (!this.estaVacio(this.formSimulacioCredito.plazofijo.registro.pk)) {
          this.registro.coperacion = this.formSimulacioCredito.plazofijo.registro.pk;
        }
        this.rqMantenimiento.CODMODULOORIGEN = undefined;
        this.rqMantenimiento.CODTRANSACCIONORIGEN = undefined;
        this.rqMantenimiento.cmodulo = undefined;
        this.rqMantenimiento.ctransaccion = undefined;
      }
      this.registro.ctipoproceso = this.seleccionadotipoproceso;
      this.registro.observacion = this.mcampos.observacion;
      this.registro.fproxseguimiento = this.crearFechaSeguimiento();
      this.registro.cmodulo = producto.pk.cmodulo;
      this.registro.cproducto = producto.pk.cproducto;
      if (this.tipodepersona === 'J') {
        this.registro.ccompania = this.datosPersonaJuridicaComponent.registro.pk.ccompania;
      } else {
        this.registro.ccompania = this.datosPersonaComponent.registro.pk.ccompania;
      }
      this.registro.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
      this.registro.cusuariopromotor = this.seleccionadoPromotor?.cpromotor;
      this.registro.cusuarioasesor = (this.mcampos.cusuarioasesor === null || this.mcampos.cusuarioasesor === undefined)
        ? this.appService.dtoServicios.mradicacion.cusuario
        : this.mcampos.cusuarioasesor;
      this.actualizar();
      this.crearNuevo();
    });
  }

  private crearFechaSeguimiento(): string {
    if (!this.mcampos.fseguimiento) {
      return null;
    }
    const fseguimiento = this.fechaToString(this.mcampos.fseguimiento);
    if (this.mcampos.horaseguimiento) {
      return fseguimiento + ` ${this.mcampos.horaseguimiento}:00`;
    } else {
      return fseguimiento + " 08:30:00";
    }
  }

  public postCommit(resp: any) {
    //super.postCommitEntityBean(resp);
    if (resp.cod === 'OK' && this.rqMantenimiento.personatemporal) {
      this.mostrarDialogoIngresoPersona = false;
      this.mostrarDialogoIngresoPersonaJuridica = false;
      setTimeout(() => {
        this.limpiarMensajes();
        this.limpiarDatosPersonaTemporal();
        this.mostrarMensajeSuccess("PERSONA INGRESADA CON ÉXITO");
      }, 500);
    } else if (resp.cod === 'OK') {
      //postCommit en caso de simulacion de Credito
      if ('TABLA' in resp) {
        this.capturarSimulacionCredito(resp);
      } else {
        this.recargar(false).then(_ => this.mostrarMensajeSuccess("TRANSACCIÓN INGRESADA CON ÉXITO"));
      }
    }
    else {
      this.mostrarMensajeError(resp.msgusu);
    }

    if (this.seleccionadotiposimulacion == 1) {
      this.formSimulacioCredito.rqMantenimiento.ctransaccion = this.rqMantenimiento.ctransaccion;
      this.formSimulacioCredito.refactRespuesta(resp);
    }
    this.rqMantenimiento.personatemporal = false;
  }

  showPersonaIngresarDialog() {
    this.mostrarDialogoIngresoPersona = true;
  }

  showPersonaJuridicaIngresarDialog() {
    this.mostrarDialogoIngresoPersonaJuridica = true;
  }

  /**
   * COMPONENTE DE PERSONA
   */
  /**Muestra lov de personas */
  mostrarLovPersona(): void {
    this.lovPersonas.showDialog();
  }

  mostrarLovPromotor(): void {
    this.lovPromotor.showDialog();
  }

  /**
   * LOV PERSONA
   */
  fijarLovPersonaSelec(reg: RegistroSeleccionado<Persona>): void {
    if (reg.registro !== undefined) {
      this.lproductos = [];
      this.lselectedproductos = [];
      if (this.seleccionadoPersona) {
        this.eliminarSimPlazo();
        this.formSimulacionPlazo.cancelar();
      }
      this.fijarPersona(reg);
      this.abrirAcordeon();
    }
  }

  abrirAcordeon() {
    this.mostrarActividadProducto = true;
    this.mostrarDatosGenerales = true;
    this.mostrarDirecciones = true;
    this.mostrarDetallesSolicitud = true;
    this.direccionDomicilioColapsed = false;
    this.direccionTrabajoColapsed = false;
    this.detalleSimulacionCollapsed = false;
  }

  fijarLovPromotor(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.npromotor = reg.registro.nombre?.trim();
      this.seleccionadoPromotor = reg.registro;
    }
  }

  fijarPersona(reg: any) {
    this.mcampos.pvinculada = reg.registro.cpersona;
    this.mcampos.cpersona = reg.registro.cpersona;
    this.seleccionadoPersona = reg.registro;
    if (reg.registro.tipodepersona === 'J') {
      this.tipodepersona = reg.registro.tipodepersona;
      this.esJuridica = true;
      this.esNatural = false;
    } else {
      this.tipodepersona = reg.registro.tipodepersona;
      this.esJuridica = false;
      this.esNatural = true;

    }
    this.consultar();
  }

  validacionLovPersonaCredito() {

    if (this.seleccionadoPersona == undefined || this.seleccionadoPersona == null) {
      throw 'Problemas al obtener la edad del socio.';
    }

    if (this.seleccionadoPersona.fnacimiento == null) {
      throw 'Registre la Fecha de nacimiento del socio.';
    }
    var edad: number = this.validaCalculaEdad(this.seleccionadoPersona.fnacimiento);
    if (this.seleccionadoPersona.tipoidentificacion === 'C') {
      if (edad < 18) {
        throw 'SOCIO MENOR DE EDAD, NO PUEDE ACCEDER A CRÉDITOS.';
      }
    }

    // this.mcampos.cpersona = reg.registro.cpersona;
    this.mcampos.cpersona = this.seleccionadoPersona.cpersona;
    // this.mcampos.identificacion = reg.registro.identificacion;
    this.mcampos.identificacion = this.seleccionadoPersona.identificacion;
    // this.solicitudComponent.mfiltros.cpersona = reg.registro.cpersona;
    this.formSimulacioCredito.mfiltros.cpersona = this.seleccionadoPersona.cpersona;
    // this.mcampos.nombre = reg.registro.nombre;
    this.mcampos.nombre = this.seleccionadoPersona.nombre;
    this.mcampos.csolicitud = null;
    // this.datosGeneralesComponent.habilitarEdicion();
    this.formSimulacioCredito.habilitarEdicion();
    // this.solicitudComponent.selectRegistro(this.solicitudComponent.registro);
    this.formSimulacioCredito.selectRegistro(this.formSimulacioCredito.registro);
    // this.solicitudComponent.registro.cpersona = reg.registro.cpersona;
    this.formSimulacioCredito.registro.cpersona = this.seleccionadoPersona.cpersona;
    // if (this.garantias) {
    //   this.garantias.mcampos.cpersona = reg.registro.cpersona;
    // }
    if (this.formSimulacioCredito.garantias) {
      this.formSimulacioCredito.garantias.mcampos.cpersona = this.seleccionadoPersona.cpersona;
    }
    /** OJO CON ESTA METODO */
    this.formSimulacioCredito.consultarArregloPagos();
  }

  validaCalculaEdad(fnacimiento: string) {
    var hoy: Date = new Date();

    var cumpleanos: Date = new Date(fnacimiento);
    var edad: number = hoy.getFullYear() - cumpleanos.getFullYear();
    var m: number = hoy.getMonth() - cumpleanos.getMonth();
    if (m < 0 || (m === 0 && hoy.getDate() < cumpleanos.getDate())) {
      edad--;
    }
    return edad;
  }

  consultarVinculacion(cpersonaVinculada: number) {
    this.formSimulacionPlazo.consultaVinculacionFamiliar = true;
    let cusuarioLogeado = this.appService.dtoServicios.mradicacion.cusuario;
    this.fijarFiltrosConsulta();
    // //this.firmantes.fijarFiltrosConsulta(this.csolicitud)
    // this.firmantes.mfiltros.pk_csolicitud = this.csolicitud;
    const mfiltroparametros = {};
    mfiltroparametros['pk_cpersonavinculada'] = cpersonaVinculada;
    const consultaVinculacionFamiliar = super.crearConsulta('TperVinculacionFamiliar', 'Y', 't.pk.cpersona', mfiltroparametros, null);
    consultaVinculacionFamiliar.addFiltroEspecial('cpersona= (select  ud.cpersona  from TsegUsuarioDetalle ud where ud.pk_cusuario = \''
      + cusuarioLogeado + '\')', '');
    consultaVinculacionFamiliar.addSubquery('TperPersonaDetalle', 'nombre', 'npersonavinculada', 'i.pk.cpersona = t.pk.cpersonavinculada');
    consultaVinculacionFamiliar.addSubquery('TperTipoVinculacion', 'nombre', 'ntipovinculacion', 'i.pk = t.ctipovinculacion');
    this.addConsultaPorAlias('TPERVINCULACIONFAMILIAR', consultaVinculacionFamiliar);



    // const mfiltrosespa = {
    //   "j.cpersona = ": cpersonaVinculada,
    //   "t.pk = ": "j.pk",
    //   "t.copcionprecancelacion =": 1,
    //   "t.pk not in ": "(select pu.pk.coperacion from TplaUnificacionPlazos  pu where pu.aplicado=true and pu.pk.coperacion=t.pk)"
    // };
    const mfiltroparametrosPersonaUsuario = {};
    mfiltroparametrosPersonaUsuario['pk_cusuario'] = cusuarioLogeado;
    const consultaPersonaUsuario = super.crearConsulta('TsegUsuarioDetalle', 'Y', null, mfiltroparametrosPersonaUsuario, null);
    this.addConsultaPorAlias('TSEGUSUARIODETALLE', consultaPersonaUsuario);

    super.consultar();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    if (!resp.PRODUCTOS) {
      this.mcampos.domiciliotemporal = resp.domiciliotemporal ?? false;
      this.mcampos.trabajotemporal = resp.trabajotemporal ?? false;
      this.mcampos.temporal = resp.temporal;
      if (this.tipodepersona === 'J') {
        this.datosPersonaJuridicaComponent.postQuery(resp);
      } else {
        this.datosPersonaComponent.postQuery(resp);
      }
      this.dirDomicilioMainComponent.postQuery(resp);
      this.dirTrabajoMainComponent.postQuery(resp);
      this.setResponse(resp);
      if (this.lproductos.length === 0) {
        delete this.rqConsulta.CODIGOCONSULTA;
        this.consultarProductos();

      }
    } else {
      this.setResponse(resp);
      if (resp.PROCESOS) {
        this.validaProcesoSolicitud(resp.PROCESOS);
      }
    }

    if ('PORCANCELAR' in resp) {
      this.lcredterminales = resp.PORCANCELAR;
    }

    this.evaluarPanel();
  }

  formatearFecha(timestamp: number): string {
    const fecha = new Date(0); // Crear un objeto de fecha a partir de la fecha base
    fecha.setUTCSeconds(timestamp / 1000); // Establecer los segundos usando el timestamp proporcionado

    const dia = fecha.getDate();
    const mes = fecha.getMonth() + 1; // Los meses en JavaScript van de 0 a 11
    const anio = fecha.getFullYear();

    return `${dia}/${mes}/${anio}`;
  }

  public consultarProductos() {
    let conProceso;
    this.mfiltros.activo = true;
    const conProducto = super.crearConsulta("ToProducto", 'Y', 'nombre', this.mfiltros, {}, {});
    conProducto.setCantidad(30);
    let cpersona: any;
    if (this.tipodepersona === 'J') {
      cpersona = !this.mcampos.temporal ? '(\'\')' : '(' + this.datosPersonaJuridicaComponent.registro.pk.cpersona + ')';
      let mfiltroespecial: any = new Object();
      mfiltroespecial = {
        'cpersonajuridicatmp': 'in ' + cpersona
      }
      conProceso = super.crearConsulta("ToProceso", "Y", 'pk.secuencia', {}, mfiltroespecial)
    } else {
      cpersona = !this.mcampos.temporal ? '(\'\')' : '(' + this.datosPersonaComponent.registro.pk.cpersona + ')';
      let mfiltroespecial = {
        't.cpersonatmp': 'in ' + cpersona
      }
      conProceso = super.crearConsulta("ToProceso", "Y", 'pk.csolicitudproceso', {}, mfiltroespecial);
    }
    conProceso.addSubquery('ToEstadoProceso', 'descripcion', 'estado', 'i.pk = t.cestadoproceso');
    conProceso.setCantidad(1000);
    this.addConsultaPorAlias("PRODUCTOS", conProducto);
    this.addConsultaPorAlias("PROCESOS", conProceso);
    super.consultar();
  }

  public validaProcesoSolicitud(procesos: any) {
    let usuario = "";
    let fechaIngreso = "";
    let estado = "";
    if (procesos.length > 0) {
      for (const proceso of procesos) {
        if ((proceso.cestadoproceso != 6 && proceso.cestadoproceso != 0 && proceso.cestadoproceso != 7)) {
          usuario = proceso.cusuarioasesor;
          fechaIngreso = this.formatearFecha(proceso.fingreso);
          estado = proceso.mdatos.estado;
          this.mostrarMensajeWarn('Ya existe una prospección ingresada al usuario: ' + usuario + ' el: ' + fechaIngreso + ' con estado actual: ' + estado);
          this.displayModalCredito = false;
        }
      }
    }
  }

  public setResponse(resp: any) {
    if (Array.isArray(resp.PRODUCTOS)) {
      this.lproductos = (resp.PRODUCTOS as any[])
        .map<Producto>(({ pk, icono, label, nombre }: any) => ({ pk, icono, label, nombre }));
      if (this.datosSimPlazo) {
        this.selectDpfDefault();
      }
    }
    if (Array.isArray(resp.PROCESOS)) {
      const productos: any[] = resp.PROCESOS
        .filter((proc: any) => proc.cestadoproceso !== 0 && proc.cestadoproceso !== 6 && proc.cestadoproceso !== 7)
      this.lproductos = this.lproductos.filter(prod => !productos
        .some(proc => proc.cmodulo === prod.pk.cmodulo && proc.cproducto === prod.pk.cproducto))
    }
  }

  eliminarSimPlazo(): void {
    this.datosSimPlazo = null;
  }

  mostrarModalAccion(producto: any) {
    if (producto.label === 'DPF') {
      this.mostrarModalPlazo();
    }
    if (producto.label === 'CRÉDITO') {
      this.mostrarModalCredito();
    }
  }

  /*********************************** */
  mostrarModalCredito(): void {
    try {
      //this.validacionLovPersonaCredito();
      this.displayModalCredito = true;
      this.displayModalPlazo = false;
      this.mostrarTabla = 'CRE';
      this.seleccionadotiposimulacion = 1;
      this.formSimulacioCredito.consultarCatalogos();
      this.formSimulacioCredito.editable = true;
      if (!this.seleccionadoPersona) {
        this.esprospeccion = true;
      }
    } catch (error) {
      this.seleccionadotiposimulacion = 0;
      var msgs: Message[] = [];
      msgs.push({ id: uuidv4(), severity: 'error', summary: error });
      this.appService.dtoServicios.mostrarMensaje(this.tabid, false, msgs);
      super.limpiarMensajes();
    }
  }

  consultarCarteraPorCancelar() {
    this.rqConsulta.mdatos.cusuarioejecutivo = this.appService.dtoServicios.mradicacion.cusuario;
    //this.rqConsulta.mdatos.diasmoraprom = 5;
    //this.rqConsulta.mdatos.capcobporcentaje = 70;
    this.rqConsulta.CODIGOCONSULTA = 'CARTERAPORCANCELAR';
    this.rqConsulta.grabarlog = '0';
    super.consultar();
  }

  mostrarModalPorCancelar(): void {
    if (!this.lcredterminales || this.lcredterminales.length === 0) {
      this.consultarCarteraPorCancelar();
    }
    this.displayModalPorCancelar = true;
  }

  expandAll() {
    this.expandedRows = this.lcredterminales.reduce((acc, p) => (acc[p.coperacion] = true) && acc, {});
  }
  collapseAll() {
    this.expandedRows = {};
  }

  seleccionarCredTerminal(terminal: any) {

    this.seleccionadotipoproceso = 14; //Terminales

    this.fijarLovPersonaSelec({
      registro: {
        temporal: false,
        ccompania: 1,
        cpersona: terminal.cpersona,
        cpersonatmp: -1,
        csocio: -1,
        fnacimiento: "",
        identificacion: terminal.identificacion,
        nombre: "",
        apellidopaterno: "",
        apellidomaterno: "",
        primernombre: "",
        segundonombre: "",
        celular: "",
        tipoidentificacion: "",
        email: "",
        tp: "",
        tipodepersona: terminal.tipodepersona,
      }
    });

    this.credterminalsel = terminal;
    this.displayModalPorCancelar = false;
    this.mostrarModalCredito();

    this.formSimulacioCredito.cambiarTipoProducto(terminal.cproducto);
    this.formSimulacioCredito.mostrar(terminal.ctipoproducto);
    this.formSimulacioCredito.registro.ctipoproducto = terminal.ctipoproducto;
    this.formSimulacioCredito.registro.cfrecuecia = terminal.cfrecuecia;
    this.formSimulacioCredito.registro.ctabla = terminal.ctabla;
    this.formSimulacioCredito.registro.cbasecalculo = terminal.cbasecalculo;
    this.formSimulacioCredito.registro.montooriginal = terminal.montooriginal;
    this.formSimulacioCredito.registro.numerocuotas = terminal.numerocuotas
    this.formSimulacioCredito.registro.cpersona = terminal.cpersona;
    this.rqMantenimiento.cpersona = terminal.cpersona;
  }

  mostrarModalPlazo(): void {
    try {
      this.displayModalPlazo = true;
    } catch (error) {
      this.seleccionadotiposimulacion = 0;
      var msgs: Message[] = [];
      msgs.push({ id: uuidv4(), severity: 'error', summary: error });
      this.appService.dtoServicios.mostrarMensaje(this.tabid, false, msgs);
      super.limpiarMensajes();
    }
  }

  private fijarFiltrosConsulta() {
    this.dirDomicilioMainComponent.mfiltros.pk_cpersona = this.mcampos.cpersona
    this.dirTrabajoMainComponent.mfiltros.pk_cpersona = this.mcampos.cpersona

    this.dirDomicilioMainComponent.fijarFiltrosConsulta();
    this.dirTrabajoMainComponent.fijarFiltrosConsulta();
  }

  accionTablaAmortizacion(dato: DatosTabla) {
    switch (dato.evento) {
      case TipoEventoTablaAmortizacion.Consultar:
        if (dato.simulacion == TipoSimulacion.CRE) {
          if (dato.registro.reportebyte) {
            this.jasperCredito.generaReportePdfBase64(dato.registro.reportebyte);
          }
          // this.tabCredito.postQuery(dato.registro);
        } else {
          this.tabPlazo.postQuery(dato.registro);
        }
        break;
      case TipoEventoTablaAmortizacion.Encerar:
        if (dato.simulacion == TipoSimulacion.CRE) {
          this.tabCredito.lregistros = [];
        } else {
          this.tabPlazo.lregistros = [];
        }

        break;
    }
  }

  mostrarMensaje(mensajes: Message[]) {
    this.appService.dtoServicios.mostrarMensaje(this.tabid, false, mensajes);
  }

  mostrarError(error: any) {
    this.appService.dtoServicios.manejoError(this.tabid, error);
  }

  /**
   * Inicio de boton de Simulacion
   * Si es una persona temporal se manda null el cpersona
   * Se envia tipodepersona (N o J) para entender si el cpersona es natural o juridica
   */
  grabarSimulacion(tipoSimulacion: TipoSimulacion) {
    let cpersonaAux = null;
    if (!this.estaVacio(this.seleccionadoPersona)) {
      if (this.seleccionadoPersona.temporal === false) {
        cpersonaAux = this.seleccionadoPersona.cpersona;
      }
    }
    switch (tipoSimulacion) {
      case TipoSimulacion.CRE:

        // this.formSimulacioCredito.grabarSimulacion();
        // this.formSimulacioCredito.rqMantenimiento.cpersona = this.seleccionadoPersona?.cpersona;

        if (!this.formSimulacioCredito.ltipoproducto.find(tp => tp.value === this.formSimulacioCredito.registro.ctipoproducto)) {
          this.mostrarMensajeError('SELECCIONE UN TIPO DE PRODUCTO, EL TIPO DE PRODUCTO ORIGINAL YA NO ESTA DISPONIBLE');
          return;
        }

        this.formSimulacioCredito.rqMantenimiento.cpersona = cpersonaAux;
        this.ejecutaSimulacionCredito();
        // this.csolicitud = this.formSimulacioCredito.codSolicitudGenerado;
        // this.formSimulacioCredito.ejecutarSimulacion();
        break;

      case TipoSimulacion.PLA:
        this.formSimulacionPlazo.rqMantenimiento.cpersona = cpersonaAux;
        this.formSimulacionPlazo.rqMantenimiento.tipodepersona = this.tipodepersona;
        this.formSimulacionPlazo.ejecutarSimulacion();
        break;
    }
  }

  ejecutaSimulacionCredito(generarreporte = false): void {


    if (!this.formSimulacioCredito.grabarSimulacion()) {
      return;
    }

    if (!this.estaVacio(this.formSimulacioCredito.mcampos.csolicitud)) {
      this.rqMantenimiento.csolicitud = this.formSimulacioCredito.mcampos.csolicitud;
    }

    this.rqMantenimiento.CODMODULOORIGEN = this.mod;
    this.rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
    this.rqMantenimiento.cmodulo = 7;
    this.rqMantenimiento.ctransaccion = 104;
    this.rqMantenimiento.essimulacion = true;
    this.rqMantenimiento.plazo = this.formSimulacioCredito.mcampos.plazo;
    this.rqMantenimiento.cpersona = this.formSimulacioCredito.rqMantenimiento.cpersona;
    this.rqMantenimiento.tipoPerson = this.tipodepersona;
    // this.rqMantenimiento.cpersona = this.mcampos.cpersona;
    this.encerarRqMantenimiento();
    if (!this.estaVacio(this.formSimulacioCredito.registro.cproducto) && !this.estaVacio(this.formSimulacioCredito.registro.ctipoproducto) &&
      Number(this.formSimulacioCredito.registro.cproducto) === 1 && Number(this.formSimulacioCredito.registro.ctipoproducto) === 11) {
      if (!this.estaVacio(this.formSimulacioCredito.mcampos.montoplazofijo)) {
        this.rqMantenimiento.montoplazofijo = this.formSimulacioCredito.mcampos.montoplazofijo.toFixed(2);
      }
      if (!this.estaVacio(this.formSimulacioCredito.mcampos.tasaplazofijo)) {
        this.rqMantenimiento.tasaplazofijo = this.formSimulacioCredito.mcampos.tasaplazofijo.toFixed(2);
      }
    }
    if (!this.estaVacio(this.formSimulacioCredito.registro.cproducto) && !this.estaVacio(this.formSimulacioCredito.registro.ctipoproducto) &&
      Number(this.formSimulacioCredito.registro.cproducto) === 2 && Number(this.formSimulacioCredito.registro.ctipoproducto) === 3) {
      if (!this.estaVacio(this.formSimulacioCredito.mcampos.montovalorcomercial)) {
        this.rqMantenimiento.montovalorcomercial = this.formSimulacioCredito.mcampos.montovalorcomercial.toFixed(2);
        this.rqMantenimiento.aniofabrica = Number(this.formSimulacioCredito.mcampos.aniofabrica);
        this.rqMantenimiento.ctipovehiculo = Number(this.formSimulacioCredito.mcampos.ctipovehiculo);
      }
    }
    if (generarreporte) {
      this.rqMantenimiento.generarreporte = generarreporte;
    } else {
      this.rqMantenimiento.generarreporte = this.formSimulacioCredito.rqMantenimiento.generarreporte;
    }

    if (this.esprospeccion) {
      this.rqMantenimiento.identifprospeccion = "0000000000";
    }
    //envia la identificacion de la persona para verificar si fue creada en el core o solo esta como temporal
    if (this.seleccionadoPersona) {
      this.rqMantenimiento.identifprospeccion = this.seleccionadoPersona.identificacion;
    }

    this.formSimulacioCredito.registro.cmodulo = 7;

    this.formSimulacioCredito.formvalidado = true;
    // this.formSimulacioCredito.registro.cpersona = this.mcampos.cpersona;
    this.formSimulacioCredito.registro.cpersona = this.formSimulacioCredito.rqMantenimiento.cpersona;
    this.formSimulacioCredito.selectRegistro(this.formSimulacioCredito.registro);
    this.formSimulacioCredito.actualizar();

    this.addMantenimientoPorAlias(this.formSimulacioCredito.alias, this.formSimulacioCredito.getMantenimiento(1));
    if (this.formSimulacioCredito.garantias) {
      super.addMantenimientoPorAlias(this.formSimulacioCredito.garantias.alias, this.formSimulacioCredito.garantias.getMantenimiento(6));
    }

    if (this.formSimulacioCredito.plazofijo) {
      //setea el formato a nuevo debido a que en la respuesta de la consulta devuelve los valores de actualizacion y de creacion como false
      this.formSimulacioCredito.plazofijo.registro.esnuevo = true;
      super.addMantenimientoPorAlias(this.formSimulacioCredito.plazofijo.alias, this.formSimulacioCredito.plazofijo.getMantenimiento(7));
    }

    super.grabar({ baseurl: environment.ZIMA_TRAMITES_API });

    //encerar mantenimiento para simulacion
    // this.lmantenimiento = [];
  }
  encerarRqMantenimiento() {
    delete this.rqMantenimiento.montovalorcomercial;
    delete this.rqMantenimiento.aniofabrica;
    delete this.rqMantenimiento.ctipovehiculo;
    delete this.rqMantenimiento.montoplazofijo;
    delete this.rqMantenimiento.tasaplazofijo;
  }


  /**
   * REPORTE
   * Si es una persona temporal se manda null el cpersona
   * Se envia el cpersonatmp para el reporte tabla pagos
   */
  descargarReporteTablaPagos(): void {
    //se elegio una del core
    let cpersonaAux = null;
    if (this.seleccionadoPersona != undefined) {
      if (this.displayModalPlazo) {
        // this.formSimulacionPlazo.solicitud.registro.cpersona = this.seleccionadoPersona.temporal?this.seleccionadoPersona.cpersonatmp:this.seleccionadoPersona.cpersona;
        if (this.seleccionadoPersona.temporal === false) {
          cpersonaAux = this.seleccionadoPersona.cpersona;
        }
        this.formSimulacionPlazo.rqMantenimiento.cpersona = cpersonaAux;
        this.formSimulacionPlazo.rqMantenimiento.cpersonatmp = this.seleccionadoPersona.cpersona;
        this.formSimulacionPlazo.rqMantenimiento.personatemporal = this.seleccionadoPersona.temporal;
      } else {
      }
    }
    this.llenaReporteParametros();
    this.formSimulacionPlazo.ejecutarSimulacion(true);
  }

  llenaReporteParametros(): void {
    this.jasperPlazo.nombreReporteJasper = '6/cotizacionplazofijo.jasper';
    this.jasperPlazo.nombreArchivo = 'COTIZACION_PLAZO';

    // Agregar parametros
    this.jasperPlazo.parametros.sucursal = this.appService.dtoServicios.mradicacion.nsucursal;
    this.jasperPlazo.parametros.oficina = this.appService.dtoServicios.mradicacion.nagencia;
    this.jasperPlazo.parametros.moneda = this.formSimulacionPlazo.solicitud.registro.mdatos.nmoneda;
    this.jasperPlazo.parametros.cuotas = this.formSimulacionPlazo.registro.numerocuotas;
    this.jasperPlazo.parametros.monto = Number(this.formSimulacionPlazo.solicitud.registro.monto.toFixed(2));
    this.jasperPlazo.parametros.tasa = this.formSimulacionPlazo.registro.tasa;
    this.jasperPlazo.parametros.frecuencia = this.formSimulacionPlazo.registro.mdatos.nfrecuencia;

    this.jasperPlazo.agregarparametrosgenerales();
    this.jasperPlazo.agregarParametrosCore();
    this.formSimulacionPlazo.rqMantenimiento.mdatos.parametros = this.jasperPlazo.parametros;

    if (this.seleccionadoPersona) {
      this.formSimulacionPlazo.rqMantenimiento.nusuarioasesor = this.appService.dtoServicios.mradicacion.np;
    }

  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const conTipIdentificaicon = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 7 }, {}, {});
    conTipIdentificaicon.cantidad = 10;
    this.addConsultaCatalogos('TIPOIDENT', conTipIdentificaicon, this.infoGeneralComponent.ltipoidentificacion, super.llenaListaCatalogo, 'pk.cdetalle');
    const conTipProcesos = super.crearConsulta('ToTipoProceso', 'Y', 't.pk', { estado: 1 }, {}, {});
    this.addConsultaCatalogos('TIPOPROCESO', conTipProcesos, this.ltiposprocesos, super.llenaListaCatalogo, 'pk', this.componentehijo, false, 'descripcion');

    this.ejecutarConsultaCatalogos();
  }

  capturarSimulacionCredito(resp: any) {
    this.fcredPlazo = resp.plazo;
    this.fcredTasaInteres = resp.tasa;
    this.fcredValorCuota = resp.valorcuota;
    this.fcredGastosLiquidacion = resp.gastosLiquidacion;
    this.fcredmtable = resp.TABLA;
  }


  descargarReportePagosCredito(): void {
    this.llenaReporteParametrosCredito();
    this.ejecutaSimulacionCredito(true);
  }

  llenaReporteParametrosCredito(): void {
    this.jasperCredito.nombreReporteJasper = "7/sim_tablaamortizacion.jasper";
    this.jasperCredito.nombreArchivo = "TABLA_PAGOS_SIM";

    // Agregar parametros
    this.jasperCredito.parametros.nsucursalsimulacion =
      this.appService.dtoServicios.mradicacion.nsucursal;
    this.jasperCredito.parametros.nagenciasimulacion =
      this.appService.dtoServicios.mradicacion.nagencia;
    // if (!this.estaVacio(this.mcampos.csucursal)) {
    //   this.fijaragenciaSucursal();
    // }
    this.jasperCredito.parametros.moneda =
      this.formSimulacioCredito.registro.mdatos.nmoneda;
    this.jasperCredito.parametros.cuotas =
      this.formSimulacioCredito.registro.numerocuotas;
    this.jasperCredito.parametros.monto = Number(
      this.formSimulacioCredito.registro.montooriginal.toFixed(2)
    );
    this.jasperCredito.parametros.tasa = this.formSimulacioCredito.registro.tasa;
    this.jasperCredito.parametros.frecuencia =
      this.formSimulacioCredito.registro.mdatos.nfrecuencia;

    this.jasperCredito.agregarparametrosgenerales();
    this.jasperCredito.agregarParametrosCore();
    this.rqMantenimiento.mdatos.parametros = this.jasperCredito.parametros;
  }

  evaluarPanel() {
    if (this.mostrarDetallesSolicitud) {
      this.agregarvalor('4');
    } else {
      this.retirarvalor('4');
    }

    if (this.mostrarDirecciones) {
      this.agregarvalor('3');
    } else {
      this.retirarvalor('3');
    }

    if (this.mostrarActividadProducto) {
      this.agregarvalor('2');
    } else {
      this.retirarvalor('2');
    }

    if (this.mostrarDatosGenerales) {
      this.agregarvalor('1');
    } else {
      this.retirarvalor('1');
    }

    if (!this.seleccionadoPersona) {
      this.agregarvalor('0');
    } else {
      this.retirarvalor('0');
    }
    console.log("verifcar", this.active)

  }

  agregarvalor(valor: string) {
    if (!this.active.includes(valor)) {
      this.active = [...this.active, valor];
    }
  }

  retirarvalor(valor: string) {
    if (this.active.includes(valor)) {
      this.active = this.active.filter(item => item !== valor);
    }
  }

  trackByProducto(index: number, item: Producto) {
    return item.pk?.cproducto + '-' + item.pk?.cmodulo;
  }

  // onMoveAllToTarget(event: any) {
  //   this.lselectedproductos = [...event.items];
  // }

  // onMoveToTarget(event: any) {
  //   event.items.forEach((item: any) => {
  //     const existe = this.lselectedproductos.some(
  //       (prod: any) =>
  //         prod.pk.cproducto === item.pk.cproducto &&
  //         prod.pk.cmodulo === item.pk.cmodulo
  //     );

  //     if (!existe) {
  //       this.lselectedproductos.push(item);
  //     }
  //   });
  // }

  // onMoveToSource(event: any) {
  //   event.items.forEach((item: any) => {
  //     const index = this.lselectedproductos.findIndex((prod: any) => prod.pk.cproducto === item.pk.cproducto && prod.pk.cmodulo === item.pk.cmodulo);
  //     if (index !== -1) {
  //       this.lselectedproductos.splice(index, 1);
  //     }
  //   });
  //   console.log('Moved items to source:', event);
  // }

  // onMoveAllToSource(event: any) {
  //   this.lselectedproductos = [];
  // }

}
