import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import { DpfVigentesComponent } from '@cima/modulos/cartera/originacion/solicitudingreso/submodulos/dpfvigentes/componentes/dpfvigentes.component';
import { GarantiasRelacionComponent } from '@cima/modulos/cartera/originacion/solicitudingreso/submodulos/garantiasrelacion/componentes/_garantiasRelacion.component';
import { SolicitudComponent } from '@cima/modulos/cartera/originacion/solicitudsimulacion/submodulos/datosgenerales/componentes/_solicitud.component';
import { TipoProductoComponent } from '@cima/modulos/generales/tipoproducto/componentes/tipoProducto.component';
import { InformacionPlanificacionComponent } from '@cima/modulos/originacion/components/informacion-planificacion/informacion-planificacion';
import { DatosTabla, Producto, TipoEventoTablaAmortizacion, TipoSimulacion } from '@cima/modulos/originacion/interfaces/ingresa-solicitud.interface';
import { SimulacionCreditoData, SimulacionDPFData } from '@cima/modulos/originacion/interfaces/seguimiento.interface';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { SelectItem } from 'primeng/api';
import { environment } from 'src/environments/environment';
import { Message } from '@cima/libreria/Message';
import { v4 as uuidv4 } from 'uuid';
import { FormularioProductoModule } from '@cima/modulos/originacion/formulario/producto/formulario-producto.module';
import { SharedModule } from '@cima/util/shared/shared.module';
import { AccordionModule } from 'primeng/accordion';


@Component({
  selector: 'app-formulario-simulacion-credito',
  templateUrl: './formulario-simulacion-credito.html',
  standalone: true,
  imports: [
    SharedModule, FormularioProductoModule, SolicitudComponent, AccordionModule, DpfVigentesComponent
  ],
})
export class FormularioSimulacionCreditoComponent extends BaseComponent implements OnInit {

  @ViewChild('formularioSolicitud', { static: true }) formularioSolicitud: NgForm;

  @Input() mcampospadre: any;

  @Input()
  infoPlanificacion: InformacionPlanificacionComponent;

  codSolicitudGenerado: number;

  /**
   * TOMADO DE _SOLICITUD
   */
  public lfrecuenciainteres: SelectItem[] = [{ label: '...', value: null }];
  public ltablaamortizacion: SelectItem[] = [{ label: '...', value: null }];
  public lbasecalculo: SelectItem[] = [{ label: '...', value: null }];
  public ahorroprogramadominimo = 0;
  public lcargosproducto = [];
  public ahorroprogramadoobligatorio: boolean = false;
  public pagoVencimiento: boolean = false;
  public maximonumcuotasgracia: number = 0;

  public minDateValue = null;
  public maxDateValue = null;
  public diaPago: boolean = true;
  public maximonumcuotas: number = 999;
  public lfrecuenciasproducto: any[] = [];
  lproducto: SelectItem[] = [{ label: '...', value: null }];
  ltipoproducto: SelectItem[] = [{ label: '...', value: null }];
  public ltipoproductototal: any[] = [];
  public ltipoarreglo: SelectItem[] = [{ label: '...', value: null }];
  public ltipovehiculo: SelectItem[] = [{ label: '...', value: null }];

  //se aplica el mismo proceso de dpf
  public cfrecuencia: number = null;


  /**
   * TOMADO DE _DATOS GENERALES
  */
  public ctipoarreglopago: String;
  /********* */

  /**
   * Tomado de solicitudSimulacion
   */
  public iniciosolicitud: boolean = false;
  public esarreglopago: boolean = false;
  public montoarreglopagos: number;
  /***** */

  //PRODUCTO RANDI B2B
  private cproductoB2B: number = 1;
  private ctipoproductoB2B: number = 11

  @Output() eventoTablaAmortizacion = new EventEmitter<DatosTabla>();
  @Output() eventoMostrarMensaje = new EventEmitter<Message[]>();
  @Output() eventoMostrarError = new EventEmitter<any>();

  regproducto: Partial<Producto> = {
    pk: { cmodulo: 0, cproducto: 0 }
  };

  @ViewChild(GarantiasRelacionComponent, { static: false })
  garantias: GarantiasRelacionComponent;

  @ViewChild(SolicitudComponent, { static: true })
  solicitud: SolicitudComponent;

  @ViewChild(DpfVigentesComponent, { static: false })
  plazofijo: DpfVigentesComponent;

  /**
   * Constructor de solicitud de cartera - originacion - solicitudsimulacion
   * @param router
   * @param appService
   */
  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcarSolicitud', 'TCARSOLICITUD', true);
    this.componentehijo = this;
  }

  ngOnInit(): void {
    super.init();
    this.consultarCatalogos();
    this.iniciosolicitud = true;
    if (this.tran === 105) {
      this.esarreglopago = true;
    }
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.pk = null;
    this.registro.cmodulo = 7;
    this.registro.cmoneda = 'USD';
    this.registro.firmaconcodeudor = false;
    this.registro.escalculosobresaldo = true;
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    this.rqConsultaCatalogos.mdatos.CODIGOCONSULTA = 'PRODCARTERAACTIVOS';
    if (this.mod === 41) {
      this.rqConsultaCatalogos.mdatos.CODMODULOORIGEN = this.mod;
      this.rqConsultaCatalogos.mdatos.CODTRANSACCIONORIGEN = this.tran;
      this.rqConsultaCatalogos.cmodulo = 7;
      this.rqConsultaCatalogos.ctransaccion = 104;
    }
    this.addConsultaCatalogos('PRODUCTO', null, this.lproducto, null, 'pk.cproducto', this);

    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos(resp) {
    if (!this.estaVacio(this.rqConsultaCatalogos.mdatos.CODIGOCONSULTA) && this.rqConsultaCatalogos.mdatos.CODIGOCONSULTA == 'PRODCARTERAACTIVOS') {
      super.llenaListaCatalogo(this.lproducto, resp.PRODUCTO, 'pk.cproducto', true, this.componentehijo);
      this.ltipoproductototal = resp.TIPOPRODUCTO;

      this.consultarCatalogosAdicionales();
    }

    if ('CARGOS' in resp && 'FRECUENCIAS' in resp) {
      this.postQueryCatalogos2(resp);
    }

    if ('TPLAOPERACIONV1' in resp) {
      this.plazofijo.fijarLovOperacionSelecPlanificacion(resp.TPLAOPERACIONV1);
      this.registro.mdatos.csolicitud = resp.TPLAOPERACIONV1.csolicitud;
    } else {
      delete this.registro.mdatos.csolicitud;
    }
    if (!this.estaVacio(resp.TIPOVEH)) {
      this.ltipovehiculo = resp.TIPOVEH;
      this.ltipovehiculo = [{ label: '...', value: null }];
      for (const item of resp.TIPOVEH) {
        this.ltipovehiculo.push({ label: item.nombre, value: item.pk });
      }
    }
    /*delete this.mcampos.ctipovehiculo;
    delete this.mcampos.montovalorcomercial;
    delete this.mcampos.aniofabrica;
    delete this.mcampos.montoplazofijo;
    delete this.mcampos.tasaplazofijo;*/
  }

  consultarCatalogosAdicionales(): void {
    this.encerarConsultaCatalogos();

    if (!this.estaVacio(this.registro.cproducto)) {
      const mfiltrosFrec: any = {
        pk_cmodulo: 7,
        pk_cproducto: this.registro.cproducto,
        pk_ctipoproducto: this.registro.ctipoproducto,
        activo: true
      };
      const consultaFrec = super.crearConsulta('TcarProductoFrecuencias', 'Y', 't.pk.cfrecuecia', null, null, mfiltrosFrec);
      consultaFrec.addSubquery('TgenFrecuencia', 'nombre', 'nfrecuencia', 'i.pk = t.pk.cfrecuecia');
      consultaFrec.cantidad = 100;
      this.addConsultaCatalogos('FRECUENCIAS', consultaFrec, this.lfrecuenciainteres, super.llenaListaCatalogo, 'pk.cfrecuecia', this.componentehijo, true, 'mdatos.nfrecuencia');
    }

    const consultaTipoTamortizacion = super.crearConsulta('TcarTipoTablaAmortizacion', 'Y', 't.nombre', {}, {});
    consultaTipoTamortizacion.cantidad = 100;
    this.addConsultaCatalogos('TIPOTABLAAMORTIZACION', consultaTipoTamortizacion, this.ltablaamortizacion, super.llenaListaCatalogo, 'pk');
    const consultaBaseCalculo = super.crearConsulta('TgenBaseCalculo', 'Y', 't.nombre', {}, {});
    consultaBaseCalculo.cantidad = 100;
    this.addConsultaCatalogos('BASECALCULO', consultaBaseCalculo, this.lbasecalculo, super.llenaListaCatalogo, 'pk');

    const consultaTipoArreglo = super.crearConsulta('TcarTipoArregloPago', 'Y', 't.nombre', {}, { pk: 'not in (\'DIF\')' });
    consultaTipoArreglo.cantidad = 30;
    this.addConsultaCatalogos('TIPOARREGLO', consultaTipoArreglo, this.ltipoarreglo, super.llenaListaCatalogo, 'pk', null, false);

    const mfiltrosVeh: any = { activo: true };
    const consultaVeh = super.crearConsulta('TgarTipoVehiculos', 'Y', 't.pk', null, null, mfiltrosVeh);
    consultaVeh.cantidad = 100;
    this.addConsultaCatalogos('TIPOVEH', consultaVeh, this.ltipovehiculo, null, 'pk', this.componentehijo, false, null);
    this.ejecutarConsultaCatalogos();
  }


  /**
   * PRODUCTO
   */
  public actualizarTipoArregloPagos() {
    this.ctipoarreglopago = this.mcampos.ctipoarreglopagos;
    this.actualizarMontoArregloPagos();
  }

  public actualizarMontoArregloPagos() {
    this.montoarreglopagos = 0;
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const r: any = this.lregistros[i];
        if (r.aprobar) {
          this.montoarreglopagos = this.montoarreglopagos + r.scapital;
        }
      }
    }
    this.registro.montooriginal = this.montoarreglopagos;
  }


  cambiarTipoProducto(codproducto: number) {
    this.registro.cproducto = codproducto;
    if (this.registro.cproducto === undefined || this.registro.cproducto === null) {
      this.limpiar();
      return;
    }

    this.fijarListaTipoProducto(codproducto);
  }
  mostrar(codtipoproducto: number) {
    this.registro.montooriginal = null;
    this.registro.numerocuotas = null;
    this.registro.ctipoproducto = codtipoproducto;
    if (this.estaVacio(this.registro.ctipoproducto)) {
      return;
    }

    this.consultarCatalogosAdicionalesTipoProducto();
  }

  limpiar() {
    this.registro.ctipoproducto = null;
    this.ltipoproducto = [];
    this.registro.cfrecuecia = null;
    this.registro.ctabla = null;
    this.registro.cbasecalculo = null;
    this.registro.tasa = null;
    this.registro.periodicidadcapital = null;
    this.registro.mesnogeneracuota = null;
    this.registro.montooriginal = null;
    this.actualizar();
  }

  fijarListaTipoProducto(cproducto: any) {
    this.ltipoproducto = [];
    this.ltipoproducto.push({ label: 'Escoger tipo de producto...', value: null });

    for (const i in this.ltipoproductototal) {
      if (this.ltipoproductototal.hasOwnProperty(i)) {
        const reg: any = this.ltipoproductototal[i];
        if (reg !== undefined && reg.value !== null && reg.pk.cproducto === Number(cproducto)) {
          this.ltipoproducto.push({ label: reg.nombre, value: reg.pk.ctipoproducto });
        }
      }
    }

    this.registro.ctipoproducto = null;
    this.llenaListaTipoProducto(this.ltipoproducto, this.componentehijo);
  }

  public llenaListaTipoProducto(pLista: any, componentehijo = null) {
    if (pLista.length <= 1) {
      this.limpiar();
      this.eventoMostrarError.emit(new Error('NO EXISTE DATOS DE TIPO PRODUCTO PARA EL PRODUCTO SELECCIONADO'));
      return;
    }
  }

  public consultarCatalogosAdicionalesTipoProducto() {
    this.encerarConsultaCatalogos();

    const mfiltrosFrec: any = { pk_cmodulo: 7, pk_cproducto: this.registro.cproducto, pk_ctipoproducto: this.registro.ctipoproducto, activo: true };
    const consultaFrec = super.crearConsulta('TcarProductoFrecuencias', 'Y', 't.pk.cfrecuecia', null, null, mfiltrosFrec);
    consultaFrec.addSubquery('TgenFrecuencia', 'nombre', 'nfrecuencia', 'i.pk = t.pk.cfrecuecia');
    consultaFrec.cantidad = 100;
    this.addConsultaCatalogos('FRECUENCIAS', consultaFrec, this.lfrecuenciainteres, null, 'pk.cfrecuecia', this.componentehijo, true, 'mdatos.nfrecuencia');

    const mfiltrosCargos: any = { pk_cmodulo: 7, pk_cproducto: this.registro.cproducto, pk_ctipoproducto: this.registro.ctipoproducto, activo: true };
    const consultaCargos = super.crearConsulta('TcarProductoCargosTabla', 'Y', 't.montodesde', null, null, mfiltrosCargos);
    consultaCargos.cantidad = 100;
    this.addConsultaCatalogos('CARGOS', consultaCargos, this.lcargosproducto, null, null, this.componentehijo, false, null);

    //consular TplaOperacion
    if (this.mod === 41 && this.tran != 1 && !this.estaVacio(this.registro.mdatos.coperacion) && this.registro.cproducto === this.cproductoB2B
      && this.registro.ctipoproducto === this.ctipoproductoB2B) {
      const mfiltrosTplaOperacion: any = { pk: this.registro.mdatos.coperacion };
      const consultaTplaOperacion = super.crearConsulta('TplaOperacion', 'N', 'T.pk', null, null, mfiltrosTplaOperacion);
      consultaTplaOperacion.cantidad = 100;
      this.addConsultaCatalogos('TPLAOPERACIONV1', consultaTplaOperacion, null, null, null, this.componentehijo, false, null);
    }
    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos2(resp: any) {

    this.lcargosproducto = resp.CARGOS;
    this.lfrecuenciasproducto = resp.FRECUENCIAS;
    this.lfrecuenciainteres = [{ label: '...', value: null }];

    if (!this.estaVacio(resp.FRECUENCIAS)) {
      for (const item of resp.FRECUENCIAS) {
        this.lfrecuenciainteres.push({ label: item.mdatos.nfrecuencia, value: item.pk.cfrecuecia });
      }
    }
    if (this.lfrecuenciainteres.length > 1) {
      this.registro.cfrecuecia = this.lfrecuenciainteres[1].value;
    }
    this.consultarDatosPrestamo();
  }

  public consultarDatosPrestamo() {
    const tipoProductoComponent = new TipoProductoComponent(this.router, this.appService);
    tipoProductoComponent.mfiltros.pk_cmodulo = 7;
    tipoProductoComponent.mfiltros.pk_cproducto = this.registro.cproducto;
    tipoProductoComponent.mfiltros.pk_ctipoproducto = this.registro.ctipoproducto;
    tipoProductoComponent.rqConsulta.CODIGOCONSULTA = 'TIPOPRODUCTOCARTERA';
    //originacion
    if (this.mod === 41) {
      tipoProductoComponent.rqConsulta.CODMODULOORIGEN = this.mod;
      tipoProductoComponent.rqConsulta.CODTRANSACCIONORIGEN = this.tran;
      tipoProductoComponent.rqConsulta.cmodulo = 7
      tipoProductoComponent.rqConsulta.ctransaccion = 104
    }
    tipoProductoComponent.rqConsulta.cmoneda = 'USD';
    const contipoProducto = tipoProductoComponent.crearDtoConsulta();

    this.appService.dtoServicios.ejecutarConsultaRest(tipoProductoComponent.getRequestConsulta('C'), { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe(
        resp => {
          if (resp.cod != 'OK') {
            this.eventoMostrarMensaje.emit([{ id: uuidv4(), severity: 'error', summary: resp.msgusu }]);
          } else {
            this.manejaRespuestaDatosProductoCartera(resp);
          }
        },
        error => {
          this.eventoMostrarError.emit(error);
        });
  }

  /**Manejo respuesta de ejecucion de login. */
  private manejaRespuestaDatosProductoCartera(resp: any) {
    const msgs = [];
    if (resp.cod === 'OK' && resp.TIPOPRODUCTO !== undefined) {
      const tp = resp.TIPOPRODUCTO[0];

      this.registro.cfrecuecia = null;
      if (this.estaVacio(this.lfrecuenciainteres) || this.lfrecuenciainteres.length >= 1) {
        for (const item of this.lfrecuenciainteres) {
          if (item.value === tp.mdatos.cfrecuencia) {
            this.registro.cfrecuecia = tp.mdatos.cfrecuencia;
            break;
          }
        }
      }

      // this.registro.montooriginal = null;
      this.registro.montocuentaacumulacion = null;
      this.registro.ctabla = tp.mdatos.ctabla;
      this.registro.cbasecalculo = tp.mdatos.cbasecalculo;
      this.registro.tasa = tp.mdatos.tasa;
      this.registro.periodicidadcapital = tp.mdatos.periodicidadcapital;
      this.registro.mesnogeneracuota = tp.mdatos.mesnogeneracuota;
      this.registro.mdatos.csegmento = tp.mdatos.csegmento;
      this.registro.backtoback = tp.mdatos.backtoback;
      //agregar backttoback para consultar en el simulador al ingresar por primera vez
      this.solicitud.registro.backtoback = tp.mdatos.backtoback;

      this.ahorroprogramadoobligatorio = tp.mdatos.cargotablaobligatorio;
      if (this.estaVacio(this.ahorroprogramadoobligatorio)) {
        this.ahorroprogramadoobligatorio = false;
      }
      this.actualizaFrecuencia();
      /****** llevar esto  al padre */
      const datosTabla: DatosTabla = {
        simulacion: TipoSimulacion.CRE,
        evento: TipoEventoTablaAmortizacion.Encerar,
        registro: null
      }
      this.eventoTablaAmortizacion.emit(datosTabla);

      setTimeout(() => {
        if (this.garantias) {
          this.garantias.mcampos.cpersona = this.mcampospadre.cpersona;
          this.garantias.consultarCatalogosAdicionales();
        }
      }, 500);
    }
  }

  public consultarArregloPagos() {
    if (!this.esarreglopago) {
      return;
    }

    const rqConsulta: any = new Object();
    rqConsulta.CODIGOCONSULTA = 'SALDOARREGLOPAGOS';
    rqConsulta.cpersona = this.mcampos.cpersona;
    this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe(
        resp => {
          this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
          if (resp.cod !== 'OK') {
            return;
          }
          this.lregistros = resp.LOPER;
        },
        error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        });
  }


  /**
   * Cambio de monto
   * @returns boolean
   */
  public permiteCambioMonto(): boolean {
    if (this.estaVacio(this.ctipoarreglopago)) {
      return true;
    }
    if (this.ctipoarreglopago === 'REF' || this.ctipoarreglopago === 'RES') {
      return false;
    }
    return true;
  }

  calculaAhorroProgramadoMinimo() {
    this.ahorroprogramadominimo = 0;
    const monto = this.registro.montooriginal;
    this.lcargosproducto.forEach(reg => {
      if (reg.montodesde <= monto && reg.montohasta >= monto) {
        this.ahorroprogramadominimo = reg.valor;
        if (reg.esvaloranual && this.registro.cfrecuecia !== 0) {
          this.ahorroprogramadominimo = this.ahorroprogramadominimo / 12;
          this.ahorroprogramadominimo = parseFloat(this.ahorroprogramadominimo.toFixed(2));
        }
      }
      this.registro.montocuentaacumulacion = this.ahorroprogramadominimo;
    });
  }

  public actualizaFrecuencia() {
    if (!this.estaVacio(this.registro.cfrecuecia) && this.registro.cfrecuecia === 0) {
      this.pagoVencimiento = true;
    } else {
      this.pagoVencimiento = false;
    }
    // this.registro.numerocuotas = null;
    this.mcampos.plazo = null;
    this.registro.mdatos.finiciopagos = null;

    if (this.estaVacio(this.registro.cfrecuecia)) {
      this.mostrarMensajeError('FRECUENCIA REQUERIDA');
      return;
    }

    this.actualizaFechaInicioFinFrecuencia();
    this.calculaAhorroProgramadoMinimo();
  }

  public actualizaFechaInicioFinFrecuencia() {
    if (this.estaVacio(this.registro.cfrecuecia)) {
      this.eventoMostrarError.emit(new Error('FRECUENCIA REQUERIDA'));
      return;
    }

    let regFrecuencia: any = this.obtenerRegistroFrecuencia(this.registro.cfrecuecia);
    let fInicio = this.integerToDate(Number(this.appService.dtoServicios.mradicacion.fcontable));
    let fFin = this.integerToDate(Number(this.appService.dtoServicios.mradicacion.fcontable));
    fInicio.setDate(fInicio.getDate() + regFrecuencia.diasmin - 1);
    fFin.setDate(fFin.getDate() + regFrecuencia.diasmax - 1);

    this.minDateValue = fInicio;
    this.maxDateValue = fFin;

    this.maximonumcuotas = regFrecuencia.maximonumcuotas;
    this.maximonumcuotasgracia = regFrecuencia.maxcuotasgracia;
  }

  private obtenerRegistroFrecuencia(cfrecuecia) {
    for (const item of this.lfrecuenciasproducto) {
      if (item.pk.cfrecuecia === cfrecuecia) {
        return item;
      }
    }
    return null;
  }

  /**
   * Valida el numero de cuotas al momento de ingresar en el input
   */
  public ingresaCuotas(): void {
    if (!this.estaVacio(this.registro.numerocuotas)) {
      this.mcampos.plazo = null;
    }
  }
  public actualizaFiniciopagos() {
    this.diaPago = true;
    if (!this.estaVacio(this.registro.mdatos.finiciopagos)) {
      this.registro.diapago = null;
      this.diaPago = false;
    }
  }

  public ingresaPlazo(): void {
    if (!this.estaVacio(this.mcampos.plazo)) {
      this.registro.numerocuotas = 1;
    }
  }

  /************* */

  muostrarGarantia(): boolean {
    // Cuando se selecciona la persoan en la pg principal puede que garantias este escondido por eso se llena la persona aqui
    // return this.solicitudComponent.registro.backtoback && this.tran == 100;
    return this.registro.backtoback && this.tran == 100;
  }
  /**
   * Ejecuccion de Boton de simulacion
   */
  grabarSimulacion(): boolean {
    this.rqMantenimiento.generarreporte = false;
    this.lmantenimiento = []; // Encerar Mantenimiento

    if (this.esarreglopago && this.estaVacio(this.mcampos.ctipoarreglopagos)) {
      this.eventoMostrarError.emit(new Error('TIPO DE ARREGLO DE PAGOS REQUERIDO'));
      return false;
    }

    if (this.esarreglopago) {
      this.registro.ctipoarreglopago = this.mcampos.ctipoarreglopagos;
      this.rqMantenimiento.loperacionarreglopagos = this.lregistros;
      if (this.rqMantenimiento.loperacionarreglopagos.length <= 0) {
        this.eventoMostrarError.emit(new Error('SELECCIONE UNA OPERACIÓN A REALIZAR ARREGLO DE PAGOS'));
        return false;
      }
      if (this.registro.montooriginal < this.montoarreglopagos) {
        this.eventoMostrarError.emit(new Error('EL MONTO DE LA SOLICITUD NO PUEDE SER MENOR AL CAPITAL PENDIENTE DE PAGO DE LAS OPERACION A REALIZAR EL ARREGLO DE PAGOS'));
        return false;
      }
    }

    if (!this.validarCondiciones() || !this.cuotaMontoCorrecto()) {
      return false;
    }
    return true;
  }

  // Inicia MANTENIMIENTO *********************
  grabar(): void {

  }

  public refactRespuesta(resp) {
    if (this.rqMantenimiento.ctransaccion === 100) {
      if (resp.cod === 'OK') {
        this.iniciosolicitud = false;
        this.deshabilitarEdicion();
        this.mcampos.csolicitud = resp.csolicitud;
        this.codSolicitudGenerado = resp.csolicitud;
      }
    }

    if (this.rqMantenimiento.ctransaccion === 104) {
      if (resp.cod === 'OK') {
        const datosTabla: DatosTabla = {
          simulacion: TipoSimulacion.CRE,
          evento: TipoEventoTablaAmortizacion.Consultar,
          registro: resp
        }
        this.eventoTablaAmortizacion.emit(datosTabla);
        this.mcampos.tasa = resp.tasa;
        this.mcampos.plazo = resp.plazo;
        this.mcampos.gastosliquidacion = resp.gastosLiquidacion;
        this.mcampos.gastosfinanciar = resp.gastosFinanciar;
        this.grabo = false;

        if (resp.LSOLGAR && this.garantias) {
          this.garantias.completarGarantias(resp.LSOLGAR);
        }
      }
    }

  }

  public crearDtoMantenimiento(posicion: any) {
    const mantenimiento = super.getMantenimiento(posicion);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
    if (resp.cod == 'OK') {
      if ('TABLA' in resp) {
        this.infoPlanificacion.capturarSimulacionCredito(resp);
      }
    }
    //si viene por planificacion o seguimiento, solo vendra el credito desde el padre
    if (this.infoPlanificacion.seleccionadotiposimulacion === 1) {
      this.refactRespuesta(resp);
    }
  }

  /**
   * Validaciones de Formulario
   */
  validarCondiciones(): boolean {
    if (!this.estaVacio(this.ahorroprogramadoobligatorio) && this.ahorroprogramadoobligatorio) {
      if (this.estaVacio(this.registro.montocuentaacumulacion) && this.ahorroprogramadominimo > 0) {
        this.eventoMostrarError.emit(new Error('MONTO AHORRO PROGRAMADO REQUERIDO'));

        return false;
      }
      if (this.registro.montocuentaacumulacion < this.ahorroprogramadominimo) {

        this.eventoMostrarError.emit(new Error('MONTO AHORRO PROGRAMADO NO PUEDE SER MENOR A: ' + this.ahorroprogramadominimo));
        return false;
      }
    }
    if (!this.estaVacio(this.registro.montocuentaacumulacion) && this.registro.montocuentaacumulacion > 0 && this.registro.montocuentaacumulacion < this.ahorroprogramadominimo) {

      this.eventoMostrarError.emit(new Error("MONTO AHORRO PROGRAMADO NO PUEDE SER MENOR A: "));
      return false;
    }
    if (!this.estaVacio(this.maximonumcuotas) && !this.estaVacio(this.registro.numerocuotas) && Number(this.registro.numerocuotas) > this.maximonumcuotas) {

      this.eventoMostrarError.emit(new Error("NUMERO DE CUOTAS NO PUEDE SER MAYOR A: " + this.maximonumcuotas));
      return false;
    }
    if (!this.estaVacio(this.maximonumcuotasgracia) && !this.estaVacio(this.registro.cuotasgracia) && Number(this.registro.cuotasgracia) > this.maximonumcuotasgracia) {

      this.eventoMostrarError.emit(new Error("NUMERO DE CUOTAS DE GRACIA NO PUEDE SER MAYOR A: " + this.maximonumcuotasgracia));
      return false;
    }
    if (!this.estaVacio(this.registro.numerocuotas) && !this.estaVacio(this.registro.cuotasgracia) && Number(this.registro.cuotasgracia) >= Number(this.registro.numerocuotas)) {

      this.eventoMostrarError.emit(new Error("NUMERO DE CUOTAS TIENE QUE SER MAYOR AL NUMERO DE CUOTAS DE GRACIA"));
      return false;
    }

    return true;
  }

  public cuotaMontoCorrecto() {
    if ((this.estaVacio(this.registro.numerocuotas) || this.registro.numerocuotas <= 0) && (this.estaVacio(this.registro.valorcuota) || this.registro.valorcuota <= 0)) {
      this.eventoMostrarError.emit(new Error('NUMERO DE CUOTA O MONTO REQUERIDO'));
      return false;
    }
    if ((!this.estaVacio(this.registro.numerocuotas) && this.registro.numerocuotas > 0) && (!this.estaVacio(this.registro.valorcuota) && this.registro.valorcuota > 0)) {
      this.eventoMostrarError.emit(new Error('EL NÚMERO Y MONTO DE CUOTA NO PUEDEN ESTAR LLENOS AL MISMO TIEMPO'));
      return false;
    }
    return true;
  }

  ejecutarSimulacion(generareporte: boolean = false): void {
    this.lmantenimiento = []; // Encerar Mantenimiento

    if (!this.estaVacio(this.mcampos.csolicitud)) {
      this.rqMantenimiento.csolicitud = this.mcampos.csolicitud;
    }
    this.solicitud.formvalidado = true;
    //
    this.registro.cpersona = this.rqMantenimiento.cpersona;
    this.solicitud.registro.cpersona = this.rqMantenimiento.cpersona;
    //
    this.registro.cmodulo = 7;
    this.solicitud.registro.cmodulo = 7;
    //actualizar el registro de simulacion para planificacion y seguimiento (Agregar el seguimietno del usuario)
    if (this.mod === 41 && (this.tran === 3 || this.tran === 4 || this.tran === 7 || this.tran === 8 || this.tran === 9 || this.tran === 10)) {
      //al tratarse de una simulacion de credito, se crea una nueva solicitud pero sin guardarse en las tablas del core, solo del proceso de prospecciones
      this.actualizarSolicitud();
      this.solicitud.registro.pk = null;
      this.solicitud.registro.esnuevo = true;
      this.solicitud.registro.actualizar = false;
      this.solicitud.selectRegistro(this.solicitud.registro);
      this.solicitud.actualizar();
    }
    this.selectRegistro(this.registro);
    this.actualizar();


    this.rqMantenimiento.CODMODULOORIGEN = this.mod;
    this.rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
    this.rqMantenimiento.cmodulo = 7;
    this.rqMantenimiento.ctransaccion = 104;
    this.rqMantenimiento.essimulacion = true;
    this.encerarRqMantenimiento();
    //Enviar la csolicitud para consultar el registro en Tplaoperacion
    if (!this.estaVacio(this.registro.mdatos.csolicitud)) {
      this.rqMantenimiento.csolicitud = this.registro.mdatos.csolicitud;
    }
    this.rqMantenimiento.generarreporte = generareporte;

    this.editable = false;
    if (!this.estaVacio(this.solicitud.registro.cproducto) && !this.estaVacio(this.solicitud.registro.ctipoproducto) && Number(this.solicitud.registro.cproducto) === 1 && Number(this.solicitud.registro.ctipoproducto) === 11) {
      if (!this.estaVacio(this.mcampos.montoplazofijo)) {
        this.rqMantenimiento.montoplazofijo = this.mcampos.montoplazofijo.toFixed(2);
      }
      if (!this.estaVacio(this.mcampos.tasaplazofijo)) {
        this.rqMantenimiento.tasaplazofijo = this.mcampos.tasaplazofijo.toFixed(2);
      }
    }
    if (!this.estaVacio(this.solicitud.registro.cproducto) && !this.estaVacio(this.solicitud.registro.ctipoproducto) && Number(this.solicitud.registro.cproducto) === 2 && Number(this.solicitud.registro.ctipoproducto) === 3) {
      if (!this.estaVacio(this.mcampos.montovalorcomercial)) {
        this.rqMantenimiento.montovalorcomercial = this.mcampos.montovalorcomercial.toFixed(2);
        this.rqMantenimiento.aniofabrica = Number(this.mcampos.aniofabrica);
        this.rqMantenimiento.ctipovehiculo = Number(this.mcampos.ctipovehiculo);
      }
    }
    if (!this.validaGrabar()) {
      return;
    }

    super.addMantenimientoPorAlias(this.solicitud.alias, this.solicitud.getMantenimiento(1));
    super.grabar({ baseurl: environment.ZIMA_TRAMITES_API });

    this.editable = true;
  }
  encerarRqMantenimiento() {
    delete this.rqMantenimiento.montovalorcomercial;
    delete this.rqMantenimiento.aniofabrica;
    delete this.rqMantenimiento.ctipovehiculo;
    delete this.rqMantenimiento.montoplazofijo;
    delete this.rqMantenimiento.tasaplazofijo;
  }

  mostrarDpfVigentes(): boolean {
    // return this.registro.backtoback && this.registro.cmodulo === 7 && this.registro.cproducto === 1 && this.registro.ctipoproducto === 11;
    //Se deshabilito para que los valores de la garantia se ingrese manualmente sin tener que crearse un dpf
    return false;
  }

  mostrarCamposDpf(): boolean {
    // muestra los imputs para los valores del dpf para la transaccion (prospeccion) y si es backtoback
    return this.solicitud.registro.backtoback;
  }

  mostrarCamposDaquiVehicular(): boolean {
    // muestra los imputs para los valores del producto daquivehicular para la transaccion (prospeccion)
    return (this.registro.cproducto === 2 && this.registro.ctipoproducto === 3);
  }

  cargarDatos(datosSimulacion: SimulacionCreditoData): void {
    this.solicitud.registro.cproducto = datosSimulacion.cproducto;
    this.solicitud.registro.ctipoproducto = datosSimulacion.ctipoproducto;
    this.solicitud.registro.cmoneda = datosSimulacion.cmoneda;
    this.solicitud.registro.ctabla = datosSimulacion.ctabla;
    this.solicitud.registro.montooriginal = datosSimulacion.monto;
    this.solicitud.registro.tasa = datosSimulacion.tasa;
    this.solicitud.registro.plazo = datosSimulacion.plazo;
    this.solicitud.registro.numerocuotas = datosSimulacion.numerocuotas;
    this.registro.firmaconcodeudor = datosSimulacion.firmaconcodeudor;
    this.registro.escalculosobresaldo = datosSimulacion.escalculosobresaldo;
    this.registro.cmoneda = datosSimulacion.cmoneda;
    this.registro.ctabla = datosSimulacion.ctabla;
    this.registro.tasa = datosSimulacion.tasa;
    this.registro.cfrecuecia = datosSimulacion.cfrecuencia;
    this.registro.plazo = datosSimulacion.plazo;

    this.registro.mdatos.coperacion = datosSimulacion.coperacion;
    this.mcampos.montoplazofijo = datosSimulacion.montodpf;
    this.mcampos.tasaplazofijo = datosSimulacion.tasadpf;
    this.mcampos.montovalorcomercial = datosSimulacion.montogarantia;
    this.mcampos.aniofabrica = datosSimulacion.aniofabricacion;
    this.mcampos.ctipovehiculo = datosSimulacion.tipovehiculo;
    // this.solicitud.registro.cfrecuecia = datosSimulacion.cfrecuencia;
    // this.solicitud.actualizaFrecuencia();

    //solo si es originacion se ejecuta este apartado
    if (this.mod === 41) {
      this.cambiarTipoProducto(datosSimulacion.cproducto);
      this.mostrar(datosSimulacion.ctipoproducto);
    }

    setTimeout(() => {
      this.registro.cfrecuecia = datosSimulacion.cfrecuencia;
      this.registro.montooriginal = datosSimulacion.monto;
      this.actualizaFrecuencia();
      this.registro.cmoneda = datosSimulacion.cmoneda;
      this.registro.ctabla = datosSimulacion.ctabla;
      this.registro.tasa = datosSimulacion.tasa;
      this.registro.plazo = datosSimulacion.plazo;
      this.registro.numerocuotas = datosSimulacion.numerocuotas;
      this.solicitud.registro.cmodulo = 7;
      this.formvalidado = true;

      this.cfrecuencia = datosSimulacion.cfrecuencia;
      this.solicitud.registro.cfrecuecia = datosSimulacion.cfrecuencia;
      this.solicitud.registro.tasa = datosSimulacion.tasa;
      this.ejecutarSimulacion();
    }, 1000);
  }


  actualizarSolicitud() {
    this.solicitud.registro.cproducto = this.registro.cproducto;
    this.solicitud.registro.ctipoproducto = this.registro.ctipoproducto;
    this.solicitud.registro.cmoneda = this.registro.cmoneda;
    this.solicitud.registro.ctabla = this.registro.ctabla;
    this.solicitud.registro.montooriginal = this.registro.montooriginal;
    this.solicitud.registro.tasa = this.registro.tasa;
    // this.solicitud.registro.plazo = this.registro.plazo;
    //Setear null plazo simulacion de credito para calcular el plazo de la solicitud en el comp de mantenimiento CompletarSolicitudGastosLiquidacion
    if (this.solicitud.registro.cfrecuecia != 0) { //para vencimiento el plazo no debe ir null
      this.solicitud.registro.plazo = null;
    }
    this.solicitud.registro.montocuentaacumulacion = this.registro.montocuentaacumulacion;
    this.solicitud.registro.numerocuotas = this.registro.numerocuotas;
    this.solicitud.registro.firmaconcodeudor = this.registro.firmaconcodeudor;
    if (this.estaVacio(this.registro.escalculosobresaldo)) {
      this.registro.escalculosobresaldo = true;
    }
    this.solicitud.registro.escalculosobresaldo = this.registro.escalculosobresaldo;
  }
}


