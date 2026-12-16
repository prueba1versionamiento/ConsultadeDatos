import { AfterViewInit, Component, OnInit, ViewChild } from "@angular/core";
import { NgForm } from "@angular/forms";
import { Router } from "@angular/router";
import { JasperComponent } from "@cima/util/componentes/jasper/componentes/jasper.component";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { Mantenimiento } from "@cima/libreria/servicios/cima-lib-dto.component";
import { PersonaTemporalDireccion } from "../../ingresopersonatemporal/componentes/direccionPersona.component";
import { InformacionGeneralComponent } from "../../ingresopersonatemporal/componentes/_informacionGeneral.component";
import { ProcesoAgrupado, ProcesoHijo, RegistroActividad } from "../../interfaces/seguimiento.interface";
import { FormularioSimulacionPlazoComponent } from "../../simulador/plazo/components/formulario-simulacion-plazo/formulario-simulacion-plazo.component";
import { ActividadComponente } from "../actividad/actividad.component";
import { TimelineComponent } from "../timeline/timeline";
import { InformacionJuridicaGeneralComponent } from "../../ingresopersonatemporal/componentes/_informacionJuridicaGeneral.component";
import { DatosTabla, Producto, TipoEventoTablaAmortizacion, TipoSimulacion } from "../../interfaces/ingresa-solicitud.interface";
import { FormularioSimulacionCreditoComponent } from "../../simulador/credito/components/formulario-simulacion/formulario-simulacion-credito.component";
import { TablaAmortizacionComponent as TablaCredito } from '../../../cartera/originacion/solicitudingreso/submodulos/tablaamortizacion/componentes/_tablaAmortizacion.component';
import { Message } from "@cima/libreria/Message";
import { SharedModule } from '@cima/util/shared/shared.module';

import { GalleriaModule } from 'primeng/galleria';
import { CardModule } from 'primeng/card';
import { DividerModule } from 'primeng/divider';
import { TimelineModule } from "primeng/timeline";
import { JasperModule } from '../../../../util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-informacion-planificacion',
  templateUrl: 'informacion-planificacion.html',
  styleUrls: ['informacion-planificacion.scss'],
  standalone: true,
  imports: [SharedModule, InformacionJuridicaGeneralComponent, PersonaTemporalDireccion, InformacionGeneralComponent, GalleriaModule, CardModule, FormularioSimulacionPlazoComponent,
    DividerModule, TimelineModule, JasperModule, FormularioSimulacionCreditoComponent, TimelineComponent, ActividadComponente]

})
export class InformacionPlanificacionComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('tblapagosPlazo', { static: false })
  public jasperPlazo: JasperComponent;

  @ViewChild('tblapagosCredito', { static: false })
  public jasperCredito: JasperComponent;

  @ViewChild('datosPersona')
  private datosPersonaComponent: InformacionGeneralComponent;

  @ViewChild('datosPersonaJuridica')
  private datosPersonaJuridicaComponent: InformacionJuridicaGeneralComponent;

  @ViewChild('dirDomicilioMain')
  private dirDomicilioMainComponent: PersonaTemporalDireccion;

  @ViewChild('dirTrabajoMain')
  private dirTrabajoMainComponent: PersonaTemporalDireccion;

  @ViewChild(ActividadComponente)
  public actividadComponente: ActividadComponente;

  @ViewChild(TimelineComponent)
  public timelineComponente: TimelineComponent;

  @ViewChild(TablaCredito)
  tabCredito: TablaCredito;

  public cpersonatmp: number | null = null;

  public cpersonareal: number | null = null;

  /** Plazo */
  @ViewChild(FormularioSimulacionPlazoComponent)
  formSimulacionPlazo: FormularioSimulacionPlazoComponent

  /**Creditos */
  @ViewChild(FormularioSimulacionCreditoComponent)
  formSimulacioCredito: FormularioSimulacionCreditoComponent;

  public values: any[] = [];
  public procesosHijos: ProcesoHijo[]
  public displayModalPlazo: boolean = false;
  //mostrar el simulador del credito en la planificacion y seguimiento
  public displayModalCredito: boolean = false;
  public mostrarDialogoEliminacion: boolean = false;
  public canEditCedula: boolean = false;
  private procesoeliminar: ProcesoHijo;
  public cestadoactual: number;
  public datosProductosTabSelected: boolean = false;
  public currentTabIndex: number;
  public CRESULTAOD_EXITOSO: number = 1;
  private cestadoproceso: number;
  public mostrarTabla: string;
  public seleccionadotiposimulacion: number;

  //despliega el dialogo de cada simulador, y asigna el dato requerido para el procesamiento de informacion en la simulacion
  simulacionCredito: TipoSimulacion = TipoSimulacion.CRE;
  simulacionPlazo: TipoSimulacion = TipoSimulacion.PLA;

  public selectionEnabled: boolean = false;
  public esJuridica = true;
  public esNatural = true;
  public tipopersonaaux = 'N';
  //Parametro para guardar la persona real para validar que realizado 
  //un ingreso en la tabla TperpersonaDetalle despues de la prospeccion
  public cpersonaRealPostProspeccion;

  //variable que determina si es una persona tmp en la postProspeccion
  public cpersonatmpPostProspeccion;

  //variables para la Simulacion de Credito
  datosSimCredito: any;
  fcredValorCuota: number;
  fcredGastosLiquidacion: number;
  fcredTasaInteres: number;
  fcredPlazo: number;
  fcredmtable: any[] = [];

  //variable que almacena todas las identificaciones de las personas en prospeccion
  lidentificaciones: any[] = [];


  public constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'INFORMACIONPLANIFICACION', false);
  }

  public ngOnInit(): void {
    this.componentehijo = this;
    this.init(this.route);
  }

  public ngAfterViewInit(): void {
    this.dirDomicilioMainComponent.alias = 'PERSONADIRECCIONDOMICILIO';
    this.dirTrabajoMainComponent.alias = 'PERSONADIRECCIONTRABAJO';
    this.formSimulacionPlazo.mod = this.mod;
    this.formSimulacionPlazo.tran = this.tran;
    this.consultarCatalogos();
    this.consultarEstados();
  }

  /**
   * Se agrego cpersonareal para saber si el registro es de una persona real o temporal
   * Se agrego tipodeusuario para saber si la persona (N o J) es natural o juridica
   */
  public consultarPersonaTemporal(cpersonatmp: number, cpersonareal: number, modIdentificacion: boolean, tipodeusuario?: string): void {
    let cpersonaAux = null;
    if (!this.estaVacio(tipodeusuario)) {
      if (tipodeusuario === 'J') {
        this.tipopersonaaux = tipodeusuario;
      } else {
        this.tipopersonaaux = tipodeusuario;
        //para la simulacion de credito con una planificacion
        // this.formSimulacioCredito.rqMantenimiento.identifprospeccion = (this.obtenerIdentificacionPersona() === null || this.obtenerIdentificacionPersona() === undefined) ? this.retornaIdentificacionPorCpersona() : this.obtenerIdentificacionPersona();
      }
      this.formSimulacioCredito.rqMantenimiento.identifprospeccion = this.retornaIdentificacionPorCpersona();
      this.formSimulacioCredito.rqMantenimiento.tipoPerson = this.tipopersonaaux;
    }

    if (!this.estaVacio(cpersonareal)) {
      cpersonaAux = cpersonareal;
    }
    this.formSimulacionPlazo.rqMantenimiento.cpersona = cpersonaAux;
    //revisar esta parte, debido a que en los componentes que se envian para la simulacion de credito (componente solicitudComponent)
    //en la clase de backend llama una clase (CompletarSolicitudTasas) que valida si la persona existe de acuerdo a la cpersona de la solicitud
    // this.formSimulacioCredito.rqMantenimiento.cpersona = (cpersonaAux === null || cpersonaAux === undefined) ? cpersonatmp : cpersonaAux;

    this.canEditCedula = modIdentificacion;
    this.cpersonatmp = cpersonatmp;
    this.cpersonareal = cpersonareal;
    this.fijarFiltrosConsulta(cpersonatmp);

    if (this.tipopersonaaux === 'J') {
      const dtoConsultaDatosPersona = this.datosPersonaJuridicaComponent.crearDtoConsulta();
      this.addConsultaPorAlias(this.datosPersonaJuridicaComponent.alias, dtoConsultaDatosPersona);
      this.dirDomicilioMainComponent.entityBean = 'ToPersonaJuridicaDireccionTmp';
      const conDireccionDomicilio = this.dirDomicilioMainComponent.crearDtoConsulta();
      this.addConsultaPorAlias(this.dirDomicilioMainComponent.alias, conDireccionDomicilio);
      this.dirTrabajoMainComponent.entityBean = 'ToPersonaJuridicaDireccionTmp';
      const conDireccionTrabajo = this.dirTrabajoMainComponent.crearDtoConsulta();
      this.addConsultaPorAlias(this.dirTrabajoMainComponent.alias, conDireccionTrabajo);
    } else {
      const dtoConsultaDatosPersona = this.datosPersonaComponent.crearDtoConsulta();
      this.addConsultaPorAlias(this.datosPersonaComponent.alias, dtoConsultaDatosPersona);
      const conDireccionDomicilio = this.dirDomicilioMainComponent.crearDtoConsulta();
      this.addConsultaPorAlias(this.dirDomicilioMainComponent.alias, conDireccionDomicilio);
      const conDireccionTrabajo = this.dirTrabajoMainComponent.crearDtoConsulta();
      this.addConsultaPorAlias(this.dirTrabajoMainComponent.alias, conDireccionTrabajo);
    }
    super.consultar();
  }

  public fijarFiltrosConsulta(cpersonatmp: number): void {
    if (this.tipopersonaaux === 'J') {
      this.datosPersonaJuridicaComponent.mfiltrosigual.pk_cpersona = cpersonatmp;
    } else {
      this.datosPersonaComponent.mfiltrosigual.pk_cpersona = cpersonatmp;
    }
    this.dirDomicilioMainComponent.mfiltros.pk_cpersona = cpersonatmp;
    this.dirTrabajoMainComponent.mfiltros.pk_cpersona = cpersonatmp;
    this.dirDomicilioMainComponent.fijarFiltrosConsulta();
    this.dirTrabajoMainComponent.fijarFiltrosConsulta();
  }

  public postQuery(resp: any): void {
    if (resp.TIMELINEESTADO && Array.isArray(resp.TIMELINEESTADO)) {
      this.values = resp.TIMELINEESTADO
        .map(({ descripcion, color, pk }: any) => ({ id: pk, status: descripcion, color }));
    }
    if (this.tipopersonaaux === 'J') {
      this.datosPersonaJuridicaComponent.postQuery(resp);
    } else {
      this.datosPersonaComponent.postQuery(resp);
    }
    this.dirDomicilioMainComponent.postQuery(resp);
    this.dirTrabajoMainComponent.postQuery(resp);
    if (resp.PERSONATMP) {
      this.obtenerCPersona(resp.PERSONATMP);
    }
  }

  private consultarCatalogos(): any {
    this.encerarConsultaCatalogos();
    const conTipIdentificaicon = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 7 }, {}, {});
    const conTipIdentificaiconJurid = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 7, pk_cdetalle: 'R' }, {}, {});
    conTipIdentificaicon.cantidad = 10;
    this.addConsultaCatalogos('TIPOIDENT', conTipIdentificaicon, this.datosPersonaComponent.ltipoidentificacion, super.llenaListaCatalogo, 'pk.cdetalle');
    this.addConsultaCatalogos('TIPOIDENTJUR', conTipIdentificaiconJurid, this.datosPersonaJuridicaComponent.ltipoidentificacionjuridica, super.llenaListaCatalogo, 'pk.cdetalle');
    this.ejecutarConsultaCatalogos();
  }

  /**
   * REPORTE
   * Si es una persona temporal se manda null el cpersona
   * Se envia el cpersonatmp para el reporte tabla pagos
   */
  descargarReporteTablaPagos(): void {
    // if (this.cpersonatmp) {
    let cpersonaAux = null;
    let personatemporal = true;
    if (!this.estaVacio(this.cpersonareal)) {
      cpersonaAux = this.cpersonareal;
      personatemporal = false;
    }
    this.formSimulacionPlazo.rqMantenimiento.cpersona = cpersonaAux;
    this.formSimulacionPlazo.rqMantenimiento.cpersonatmp = this.cpersonatmp;
    this.formSimulacionPlazo.rqMantenimiento.personatemporal = personatemporal;
    this.formSimulacionPlazo.rqMantenimiento.tipodepersona = this.tipopersonaaux;
    // }

    this.llenaReporteParametros();
    this.formSimulacionPlazo.ejecutarSimulacion(true);
  }

  llenaReporteParametros(): void {
    this.jasperPlazo.nombreReporteJasper = '6/cotizacionplazofijo.jasper';
    this.jasperPlazo.nombreArchivo = 'cotizacion_plazo_fijo';


    let nusuarioasesor: string;
    if (this.procesosHijos.length > 0) {
      nusuarioasesor = this.actividadComponente.registro.mdatos.nusuarioasesor
    }
    this.formSimulacionPlazo.rqMantenimiento.nusuarioasesor = nusuarioasesor;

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
  }

  private consultarEstados(): any {
    this.encerarConsulta();
    const conEstadosProcesos = super.crearConsulta('ToEstadoProceso', 'Y', 't.pk', {}, { pk: 'not in (0,1)' });
    conEstadosProcesos.cantidad = 5;
    this.addConsultaPorAlias("TIMELINEESTADO", conEstadosProcesos);

    super.consultar();
  }

  public cargarProcesosHijos(procesosHijos: ProcesoHijo[]): void {
    this.cpersonaRealPostProspeccion = procesosHijos[0].cpersonareal !== null ? procesosHijos[0].cpersonareal : procesosHijos[0].cpersona;
    this.cpersonatmpPostProspeccion = procesosHijos[0].cpersonajuridicatmp ? procesosHijos[0].cpersonajuridicatmp : procesosHijos[0].cpersonatmp;
    if (procesosHijos[0].cpersonajuridicatmp != null) {
      this.esJuridica = true;
      this.esNatural = false;
    } else {
      this.esJuridica = false;
      this.esNatural = true;
    }
    this.procesosHijos = procesosHijos.map(proc => {
      if (proc.cestadoproceso !== 0) {
        this.cestadoproceso = proc.cestadoproceso;
        this.cestadoactual = proc.cestadoproceso;
        this.actividadComponente.registro.fingreso = proc.fingreso;
        this.actividadComponente.registro.cestadoactual = this.cestadoactual;
        this.actividadComponente.CESTADOINICIAL = this.cestadoactual;
        if (this.tran == 9) {
          // Confirmado por calidad que solo se utiliza en la transaccion Seguimiento Usuario.  
          this.selectionEnabled = true;
        }

      }
      return { ...proc };
    });
    if (this.procesosHijos.length % 2 !== 0 && this.procesosHijos.length > 0) {
      this.procesosHijos[this.procesosHijos.length - 1].full = true;
    }
    if (procesosHijos.length > 0) {
      this.actividadComponente.registro.cresultado = procesosHijos[0].cresultado;
      if (procesosHijos.some(producto => producto.cproducto === 1 && producto.cmodulo === 6)) {
        this.actividadComponente.tieneProductoCredito = true;
      } else {
        this.actividadComponente.tieneProductoCredito = false;
      }
      this.actividadComponente.finalizaRapido = false;
    }
  }



  /**
 * Seleccione un estado específico y actualice el estado actual.
 *
 * @param statusId El identificador del estado que se desea seleccionar.
 */
  selectStatus(statusId: any): void {
    //Condicion para que el estado cerrado solo sea informativo
    if (statusId === 6) {
      return;
    }
    // Verifica si el estado actual es mayor que el estado deseado
    if (this.cestadoproceso > statusId) {
      // Muestra un mensaje de error si no es posible seleccionar el estado
      this.mostrarMensajeError("NO ES POSIBLE SELECCIONAR ESTE ESTADO, POR FAVOR ELIJA OTRO ESTADO.");
    } else {
      // Limpia los mensajes de error si no hay problemas con la selección
      this.limpiarMensajes();

      // Actualiza el estado actual al estado deseado
      this.cestadoactual = statusId;

      // Actualiza el estado actual en el componente de actividad
      this.actividadComponente.registro.cestadoactual = this.cestadoactual;

      //
      this.actividadComponente.mostrarListaDPF();

    }
  }

  public obtenerActividad(): [RegistroActividad, ProcesoHijo[]] {
    const actividad = this.actividadComponente.obtenerActividad();
    this.procesosHijos = this.procesosHijos.map(proc => ({ ...proc, cestadoprocesooriginal: null }));
    return [actividad, this.procesosHijos];
  }

  public eliminarProceso(): void {
    const estadoEliminado = this.procesoeliminar.proximosEstadosProcesos.find(estado => estado.cestadoproceso === 0);
    if (estadoEliminado) {
      this.procesoeliminar.cestadoprocesooriginal = {
        cestadoproceso: this.procesoeliminar.cestadoproceso,
        nestadoproceso: this.procesoeliminar.nestadoproceso,
        estadoprocesocolor: this.procesoeliminar.estadoprocesocolor,
        observacion: this.procesoeliminar.observacion
      }
      this.procesoeliminar.cestadoproceso = estadoEliminado.cestadoproceso;
      this.procesoeliminar.nestadoproceso = estadoEliminado.nestadoproceso;
      this.procesoeliminar.estadoprocesocolor = estadoEliminado.estadoprocesocolor;
      this.procesoeliminar.observacion = this.registro.observacion;
      if (this.procesoeliminar.cproducto === 1 && this.procesoeliminar.cmodulo === 6)
        this.actividadComponente.tieneProductoCredito = false;
      this.actividadComponente.mostrarListaDPF();
    }
    this.mostrarDialogoEliminacion = false;
    this.registro.observacion = null;
  }

  public mostrarDialogoElim(proceso: ProcesoHijo): void {
    this.mostrarDialogoEliminacion = true;
    this.procesoeliminar = proceso;
  }

  public undoEliminado(proceso: ProcesoHijo): void {
    if (proceso.cestadoprocesooriginal) {
      const { cestadoproceso, nestadoproceso, estadoprocesocolor, observacion } = proceso.cestadoprocesooriginal;
      proceso.cestadoproceso = cestadoproceso;
      proceso.nestadoproceso = nestadoproceso;
      proceso.estadoprocesocolor = estadoprocesocolor;
      proceso.observacion = observacion;
      delete proceso.cestadoprocesooriginal;
      if (proceso.cproducto === 1 && proceso.cmodulo === 6)
        this.actividadComponente.tieneProductoCredito = true;
      this.actividadComponente.mostrarListaDPF();
    }
  }

  public cargarDatos(fseguimiento: string, observacion: string): void {
    if (fseguimiento) {
      const fdateseguimiento = new Date(Number(fseguimiento));
      this.actividadComponente.registro.fseguimiento = fdateseguimiento;
      this.actividadComponente.registro.horaseguimiento = this.obtenerTime(fdateseguimiento);
    } else {
      this.actividadComponente.registro.fseguimiento = null;
      this.actividadComponente.registro.horaseguimiento = null;
    }
    this.actividadComponente.registro.observacion = observacion;
  }

  private obtenerTime(date: Date) {
    const hours = date.getHours().toString().length === 1 ? `0${date.getHours()}` : `${date.getHours()}`;
    const minutes = date.getMinutes().toString().length === 1 ? `0${date.getMinutes()}` : `${date.getMinutes()}`;
    return `${hours}:${minutes}`;
  }

  public cargarUsuarioAsesor(cusuario: string): void {
    this.actividadComponente.cargarUsuarioAsesor(cusuario);
  }

  public mostrarModalPlazo(): void {
    const proceso = this.procesosHijos.find(proc => !!proc.monto && !!proc.plazo);
    if (proceso) {
      this.formSimulacionPlazo.cargarDatos({
        cfrecuencia: proceso.cfrecuencia,
        cproducto: proceso.cproductosim,
        ctipoproducto: proceso.ctipoproductosim,
        monto: proceso.monto,
        plazo: proceso.plazo,
        ctabla: proceso.ctabla,
        cmoneda: proceso.cmoneda,
        tasa: proceso.tasa
      })
    } else {
      this.formSimulacionPlazo.solicitud.registro.cmodulo = 6;
    }
    this.displayModalPlazo = true;
  }

  public crearDtoMantenimientoActividades(procesohijos: ProcesoHijo[]): Mantenimiento {
    return this.actividadComponente.crearDtoMantenimiento(procesohijos);
  }

  mostrarMensaje(mensajes: Message[]) {
    this.appService.dtoServicios.mostrarMensaje(this.tabid, false, mensajes);
  }

  mostrarError(error: any) {
    this.appService.dtoServicios.manejoError(this.tabid, error);
  }

  grabarSimulacion(tipoSimulacion: TipoSimulacion): void {

    switch (tipoSimulacion) {
      case TipoSimulacion.PLA:
        this.formSimulacionPlazo.ejecutarSimulacion();
        break;
      case TipoSimulacion.CRE:
        this.formSimulacioCredito.ejecutarSimulacion();
        break;
    }
  }

  guardarDatosSimPlazo(): void {
    const proceso = this.procesosHijos.find(proc => (!!proc.monto && !!proc.plazo) || (proc.cmodulo === 6 && proc.cproducto === 1));
    if (proceso) {
      proceso.monto = this.formSimulacionPlazo.solicitud.registro.monto;
      proceso.plazo = this.formSimulacionPlazo.solicitud.registro.plazo;
      proceso.tasa = this.formSimulacionPlazo.solicitud.registro.tasa;
      proceso.cproductosim = this.formSimulacionPlazo.solicitud.registro.cproducto;
      proceso.ctipoproductosim = this.formSimulacionPlazo.solicitud.registro.ctipoproducto;
      proceso.interesanticipado = this.formSimulacionPlazo.solicitud.registro.interesanticipado;
      proceso.cbasecalculo = this.formSimulacionPlazo.solicitud.registro.cbasecalculo;
      proceso.ctabla = this.formSimulacionPlazo.solicitud.registro.ctabla;
      proceso.cfrecuencia = this.formSimulacionPlazo.solicitud.registro.cfrecuecia;
    }
    this.cancelarSimPlazo();
  }

  cancelarSimPlazo(): void {
    this.formSimulacionPlazo.limpiarMensajes();
    this.displayModalPlazo = false;
    this.limpiarMensajes();
  }

  public obtenerMantenimientoDatosPersonales(): Mantenimiento {
    this.datosPersonaComponent.registro.actualizar = true;
    this.datosPersonaComponent.registro.esnuevo = false;
    this.datosPersonaComponent.registro.nombre = this.obtenerNombrePersona();
    return this.datosPersonaComponent.getMantenimiento(2);
  }

  public obtenerMantenimientoDireccionTrabajo(): Mantenimiento {
    this.dirTrabajoMainComponent.registro.actualizar = true;
    this.dirTrabajoMainComponent.registro.esnuevo = false;
    return this.dirTrabajoMainComponent.getMantenimiento(3);
  }

  public obtenerMantenimientoDireccionDomicilio(): Mantenimiento {
    this.dirDomicilioMainComponent.registro.actualizar = true;
    this.dirDomicilioMainComponent.registro.esnuevo = false;
    return this.dirDomicilioMainComponent.getMantenimiento(3);
  }

  public obtenerNombrePersona(): string {
    return `${this.datosPersonaComponent.registro.apellidopaterno} ${this.datosPersonaComponent.registro.primernombre}`;
  }

  public obtenerIdentificacionPersona(): string {
    return this.datosPersonaComponent.registro.identificacion;
  }

  public consultarTimeline(csolicitudproceso: number, proceso: ProcesoAgrupado): void {
    this.timelineComponente.consultarTimeline(csolicitudproceso, proceso);
  }

  /**
  * Obtiene y asigna el valor de "cpersonareal" de la primera persona en la respuesta.
  *
  * @param resp La respuesta que contiene información de personas.
  */
  public obtenerCPersona(resp: any): void {
    this.formSimulacioCredito.rqMantenimiento.cpersona = null;
    for (const persona of resp) {
      //Si el cpersona real esta vacio de la tabla ToPersonaTMP se asigna cpersonaRealPostProspeccion 
      //que se obtuvo desde el componente back ConsultaProceso
      if (this.estaVacio(persona.cpersonareal)) {
        this.actividadComponente.registro.cpersona = this.cpersonaRealPostProspeccion;
      } else {
        // Asigna el valor de "cpersonareal" de la primera persona a la propiedad "cpersona" del registro en el componente de actividad
        this.actividadComponente.registro.cpersona = persona.cpersonareal;
      }
      this.actividadComponente.registro.identificacion = persona.identificacion;
      //AGREGAR LA CPERSONA REAL PARA CREDITO
      if (this.formSimulacioCredito && !this.estaVacio(persona.cpersonareal)) {
        this.formSimulacioCredito.rqMantenimiento.cpersona = persona.cpersonareal;
      }
      // Rompe el bucle después de asignar el valor de la primera persona
      break;
    }
  }

  public obtenerNombrePersonaJuridica(): string {
    return `${this.datosPersonaJuridicaComponent.registro.nombrecomercial}`;
  }

  public obtenerIdentificacionPersonaJuridica(): string {
    return this.datosPersonaJuridicaComponent.registro.identificacion;
  }

  public obtenerMantenimientoDatosPersonalesJuridicas(): Mantenimiento {
    this.datosPersonaJuridicaComponent.registro.actualizar = true;
    this.datosPersonaJuridicaComponent.registro.esnuevo = false;
    this.datosPersonaJuridicaComponent.registro.nombrecomercial = this.obtenerNombrePersonaJuridica();
    return this.datosPersonaJuridicaComponent.getMantenimiento(2);
  }

  /**
   * Metodo que consulta al componente hijo para validar el coperacion es requerido o no 
   * al realizar el mantenimiento
   * @returns boolean
   */
  public validarOperacion(): boolean {
    return this.actividadComponente.validarOperacion();
  }

  /**
   * Metodo que guarda los datos del credito de la simulacion (para seguimiento y plannificacion)
   * 
   * @returns
   */
  guardarDatosSimCredito(): void {
    const proceso = this.procesosHijos.find(proc => (!!proc.monto && !!proc.plazo) || (proc.cmodulo === 7 && proc.cproducto === 17));
    if (proceso) {
      //debido a que el formulario esta creado para manejarse independiente, no se necesita del componente de solicitud
      proceso.monto = this.formSimulacioCredito.registro.montooriginal;
      proceso.plazo = this.formSimulacioCredito.registro.plazo;
      proceso.tasa = this.formSimulacioCredito.registro.tasa;
      proceso.cproductosim = this.formSimulacioCredito.registro.cproducto;
      proceso.ctipoproductosim = this.formSimulacioCredito.registro.ctipoproducto;
      proceso.interesanticipado = this.formSimulacioCredito.registro.interesanticipado;
      proceso.cbasecalculo = this.formSimulacioCredito.registro.cbasecalculo;
      proceso.ctabla = this.formSimulacioCredito.registro.ctabla;
      proceso.cfrecuencia = this.formSimulacioCredito.registro.cfrecuecia;
      proceso.numerocuotas = this.formSimulacioCredito.registro.numerocuotas;
      proceso.escalculosobresaldo = this.formSimulacioCredito.registro.escalculosobresaldo;
      proceso.firmaconcodeudor = this.formSimulacioCredito.registro.firmaconcodeudor;

      //INFORMACION DEL PRODUCCION DAQUIVEHICULAR
      if (!this.estaVacio(this.formSimulacioCredito.registro.cproducto) && !this.estaVacio(this.formSimulacioCredito.registro.ctipoproducto) && Number(this.formSimulacioCredito.registro.cproducto) === 2 && Number(this.formSimulacioCredito.registro.ctipoproducto) === 3) {
        proceso.aniofabricacion = this.formSimulacioCredito.mcampos.aniofabrica;
        proceso.montogarantia = this.formSimulacioCredito.mcampos.montovalorcomercial;
        proceso.tipovehiculo = this.formSimulacioCredito.mcampos.ctipovehiculo;
      } else {
        proceso.aniofabricacion = null;
        proceso.montogarantia = null;
        proceso.tipovehiculo = null;
      }

      //INFORMACION DEL PRODUCTO RANDI B2B
      if (!this.estaVacio(this.formSimulacioCredito.registro.cproducto) && !this.estaVacio(this.formSimulacioCredito.registro.ctipoproducto) && Number(this.formSimulacioCredito.registro.cproducto) === 1 && Number(this.formSimulacioCredito.registro.ctipoproducto) === 11) {
        proceso.montodpf = this.formSimulacioCredito.mcampos.montoplazofijo;
        proceso.tasadpf = this.formSimulacioCredito.mcampos.tasaplazofijo;
      } else {
        proceso.montodpf = null;
        proceso.tasadpf = null;
      }

    }
    this.cancelarSimCredito();
  }

  /**
   * Metodo que cancela la simulacion del credito (cierra el dialogo)
   * 
   */
  cancelarSimCredito(): void {
    this.formSimulacioCredito.limpiarMensajes();
    this.displayModalCredito = false;
    this.limpiarMensajes();
  }

  accionTablaAmortizacion(dato: DatosTabla) {
    switch (dato.evento) {
      case TipoEventoTablaAmortizacion.Consultar:
        if (dato.simulacion == TipoSimulacion.CRE) {
          if (dato.registro.reportebyte) {
            this.jasperCredito.generaReportePdfBase64(dato.registro.reportebyte);
          }
        }
        break;
      case TipoEventoTablaAmortizacion.Encerar:
        if (dato.simulacion == TipoSimulacion.CRE) {
          this.tabCredito.lregistros = [];
        }

        break;
    }
  }

  mostrarModalAccion(producto: Producto) {

    if (producto.pk.cmodulo === 6 && producto.pk.cproducto === 1) {
      this.mostrarModalPlazo();
    }
    if (producto.pk.cmodulo === 7 && producto.pk.cproducto === 17) {
      this.mostrarModalCredito();
    }
  }

  public mostrarModalCredito(): void {
    this.mostrarTabla = 'CRE';
    this.seleccionadotiposimulacion = 1;
    this.formSimulacioCredito.editable = true;
    const proceso = this.procesosHijos.find(proc => !!proc.monto && !!proc.plazo);
    if (proceso) {
      this.formSimulacioCredito.cargarDatos({
        cfrecuencia: proceso.cfrecuencia,
        cproducto: proceso.cproductosim,
        ctipoproducto: proceso.ctipoproductosim,
        monto: proceso.monto,
        plazo: proceso.plazo,
        ctabla: proceso.ctabla,
        cmoneda: proceso.cmoneda,
        tasa: proceso.tasa,
        numerocuotas: proceso.numerocuotas,
        coperacion: proceso.coperacion,
        firmaconcodeudor: proceso.firmaconcodeudor,
        escalculosobresaldo: proceso.escalculosobresaldo,
        montodpf: proceso.montodpf,
        tasadpf: proceso.tasadpf,
        montogarantia: proceso.montogarantia,
        aniofabricacion: proceso.aniofabricacion,
        tipovehiculo: proceso.tipovehiculo
      })
    } else {
      this.formSimulacioCredito.solicitud.registro.cmodulo = 7;
    }
    this.displayModalCredito = true;
  }

  /**
   * Metodo que guarda las variables de la simulacion del credito para presentacion
   * @param resp 
   */
  capturarSimulacionCredito(resp: any) {
    this.fcredPlazo = resp.plazo;
    this.fcredTasaInteres = resp.tasa;
    this.fcredValorCuota = resp.valorcuota;
    this.fcredGastosLiquidacion = resp.gastosLiquidacion;
    this.fcredmtable = resp.TABLA;
  }

  /**
   * Metodo que hace la descarga del reporte de la tabla de amortizacion de la simulacion del credito
   */
  descargarReportePagosCredito(): void {
    this.llenaReporteParametrosCredito();
    this.formSimulacioCredito.ejecutarSimulacion(true);
  }

  /**
   * Metodo que genera el jasper y captura los parametros del reporte de la simulacion de credito
   * 
   */
  llenaReporteParametrosCredito(): void {
    this.jasperCredito.nombreReporteJasper = "7/sim_tablaamortizacion.jasper";
    this.jasperCredito.nombreArchivo = "TABLA_PAGOS_SIM";

    // Agregar parametros
    this.jasperCredito.parametros.nsucursalsimulacion =
      this.appService.dtoServicios.mradicacion.nsucursal;
    this.jasperCredito.parametros.nagenciasimulacion =
      this.appService.dtoServicios.mradicacion.nagencia;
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
    this.formSimulacioCredito.rqMantenimiento.mdatos.parametros = this.jasperCredito.parametros;
  }

  /**
   * Retorna la identificacion de la persona ya sea real (en core) o temporal (en prospeccion)
   * @returns string
   */
  public retornaIdentificacionPorCpersona(): string {
    let identificacionRetorna;
    identificacionRetorna = this.lidentificaciones.find(identificacion => !this.estaVacio(this.cpersonatmpPostProspeccion) && identificacion.cpersona === this.cpersonatmpPostProspeccion);
    if (identificacionRetorna) {
      return identificacionRetorna.identificacion;
    } else {
      identificacionRetorna = this.lidentificaciones.find(identificacion => !this.estaVacio(this.cpersonaRealPostProspeccion) && identificacion.cpersona === this.cpersonaRealPostProspeccion);
      if (identificacionRetorna) {
        return identificacionRetorna.identificacion;
      } else {
        return "";
      }
    }
  }

}