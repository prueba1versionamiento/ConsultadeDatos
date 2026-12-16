import { environment } from './../../../../../../environments/environment';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { LovSolicitudesComponent } from '../../../lov/solicitudes/componentes/lov.solicitudes.component';

import { DatosGeneralesComponent } from '../../solicitudingreso/submodulos/datosgenerales/componentes/_datosGenerales.component';
import { SolicitudComponent } from '../../solicitudingreso/submodulos/datosgenerales/componentes/_solicitud.component';
import { DatosComponent } from '../../solicitudingreso/submodulos/datosgenerales/componentes/_datos.component';

import { TablaAmortizacionComponent } from '../../solicitudingreso/submodulos/tablaamortizacion/componentes/_tablaAmortizacion.component';
import { PersonasRelacionComponent } from '../../solicitudingreso/submodulos/personasrelacion/componentes/_personasRelacion.component';
import { SegurosComponent } from '../../solicitudingreso/submodulos/seguros/componentes/_seguros.component';
import { CuentasDebitoComponent } from '../../solicitudingreso/submodulos/cuentasdebito/componentes/_cuentasDebito.component';
import { GastosLiquidacionComponent } from '../../solicitudingreso/submodulos/gastosliquidacion/componentes/_gastosLiquidacion.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { GarantiasRelacionComponent } from '../../solicitudingreso/submodulos/garantiasrelacion/componentes/_garantiasRelacion.component';
import { TramiteDatosComponent } from '@cima/modulos/bpm/util/tramitedatos/componentes/tramiteDatos.component';
import { ScoreComponent } from '../../solicitudingreso/submodulos/score/componentes/_score.component';
import { v4 as uuidv4 } from 'uuid';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';


@Component({
  selector: 'app-solicitud-ingreso',
  templateUrl: 'solicitudIngreso.html',
  standalone: true,
  imports: [SharedModule,
    DatosGeneralesComponent, SolicitudComponent, DatosComponent, TablaAmortizacionComponent, PersonasRelacionComponent,
    SegurosComponent, CuentasDebitoComponent, GastosLiquidacionComponent, TramiteDatosComponent, JasperModule, GarantiasRelacionComponent, ScoreComponent,
    CardModule, TagModule],
})
export class SolicitudIngresoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('solicitud', { static: false })
  public solicitud: JasperComponent;

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;

  @ViewChild(LovSolicitudesComponent, { static: false })
  private lovSolicitudes: LovSolicitudesComponent;

  @ViewChild(DatosGeneralesComponent, { static: true })
  datosGeneralesComponent: DatosGeneralesComponent;

  @ViewChild(SolicitudComponent, { static: true })
  solicitudComponent: SolicitudComponent;

  @ViewChild(DatosComponent, { static: true })
  datosComponent: DatosComponent;

  @ViewChild(CuentasDebitoComponent, { static: false })
  cuentasDebitoComponent: CuentasDebitoComponent;

  @ViewChild(TablaAmortizacionComponent, { static: false })
  tablaAmortizacionComponent: TablaAmortizacionComponent;

  @ViewChild(GastosLiquidacionComponent, { static: false })
  gastosLiquidacionComponent: GastosLiquidacionComponent;

  @ViewChild(PersonasRelacionComponent, { static: false })
  personasRelacionComponent: PersonasRelacionComponent;

  @ViewChild(SegurosComponent, { static: false })
  segurosComponent: SegurosComponent;

  @ViewChild(GarantiasRelacionComponent, { static: true })
  garantias: GarantiasRelacionComponent;

  @ViewChild(TramiteDatosComponent, { static: true })
  tramiteDatosComponent: TramiteDatosComponent;

  @ViewChild('acta', { static: false })
  public acta: JasperComponent;

  @ViewChild(ScoreComponent, { static: true })
  private scoreComponet: ScoreComponent;


  private csolicitud = 0;

  public mostrarMotivosNegacion = false;

  constructor(router: Router, appService: AppService, public route: ActivatedRoute) {
    super(router, appService, 'ABSTRACT', 'CREASOLICITUDINGRESO', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    // Primero asignar componentes antes de iniciar
    // this.componentebpm = this.bpmDatosComponent;
    // this.componentebpm.componenteprincipal = this.solicitudComponent;
    // this.componentebpm.esdocsporproducto = true;
    // this.rqMantenimiento.BPMALIASREGISTRO = this.solicitudComponent.alias;

    super.init(this.formFiltros, this.route);
    try {
      this.datosGeneralesComponent.accionesEditar.cancelar();
    } catch (error) {
    }
    this.consultarCatalogos();
  }

  ngAfterViewInit() {
    this.tramiteDatosComponent.initTramite(this.route, this.componentehijo, this.solicitudComponent);
    this.componentehijo.componenteprincipal = this.tramiteDatosComponent;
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
  public consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta() {
    this.fijarFiltrosConsulta();
    // Consulta datos.

    const conSol = this.solicitudComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.solicitudComponent.alias, conSol);

    const conDatos = this.datosComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.datosComponent.alias, conDatos);

    const conDebitos = this.cuentasDebitoComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.cuentasDebitoComponent.alias, conDebitos);

    this.tablaAmortizacionComponent.mcampos.csolicitud = this.csolicitud;

    this.personasRelacionComponent.mfiltros.pk_csolicitud = this.csolicitud;
    const conPerRelacion = this.personasRelacionComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.personasRelacionComponent.alias, conPerRelacion);

    this.segurosComponent.mfiltros.pk_csolicitud = this.csolicitud;
    const conSeguro = this.segurosComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.segurosComponent.alias, conSeguro);

    this.gastosLiquidacionComponent.mfiltros.pk_csolicitud = this.csolicitud;
    const conGastos = this.gastosLiquidacionComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.gastosLiquidacionComponent.alias, conGastos);

    this.garantias.mfiltros.pk_csolicitud = this.csolicitud;
    const conGarantias = this.garantias.crearDtoConsulta();
    this.addConsultaPorAlias(this.garantias.alias, conGarantias);

    const mfiltroFechaGeneraSolicitud = {};
    mfiltroFechaGeneraSolicitud['pk.codigo'] = 'FECHAGENERASOLICITUD';
    const consGeneraSolicitud = super.crearConsulta('TcarParametros', 'N', 't.pk', mfiltroFechaGeneraSolicitud, null);
    this.addConsultaPorAlias('FGENERASOLICITUD', consGeneraSolicitud);

    const mfiltroFechaGeneraSolicitudActa48 = {};
    mfiltroFechaGeneraSolicitudActa48['pk.codigo'] = 'FGENERASOLICITUDACTA48';
    const consGeneraSolicitudActa48 = super.crearConsulta('TcarParametros', 'N', 't.pk', mfiltroFechaGeneraSolicitudActa48, null);
    this.addConsultaPorAlias('FGENERASOLICITUDACTA48', consGeneraSolicitudActa48);

    if (this.mod === 7 && this.tran === 122) {
      const mFiltrotSostenible = { 't.pk =': 9480 };
      const contSostenible = super.crearConsulta('TgenCatalogo', 'N', 't.pk', null, mFiltrotSostenible);
      this.addConsultaPorAlias('CCATTRANSSOTENIBLE', contSostenible);

      const mFiltroeEnergetica = { 't.pk =': 9481 };
      const conseEnergetica = super.crearConsulta('TgenCatalogo', 'N', 't.pk', null, mFiltroeEnergetica);
      this.addConsultaPorAlias('CCATEENERGETICA', conseEnergetica);

      const mFiltroeCircular = { 't.pk =': 9482 };
      const conseCircular = super.crearConsulta('TgenCatalogo', 'N', 't.pk', null, mFiltroeCircular);
      this.addConsultaPorAlias('CCATECIRCULAR', conseCircular);
    }
  }

  private fijarFiltrosConsulta() {
    // El componente de BPM llena la variable mfiltros del componenteprincipal
    this.csolicitud = this.mfiltros.pk;

    this.solicitudComponent.mfiltros.pk = this.csolicitud;
    this.solicitudComponent.mfiltros.cpersona = this.registro.cpersona;
    this.solicitudComponent.fijarFiltrosConsulta();

    this.datosComponent.mfiltros.pk = this.csolicitud;
    this.datosComponent.fijarFiltrosConsulta();

    this.cuentasDebitoComponent.mfiltros.pk_csolicitud = this.csolicitud;
    this.cuentasDebitoComponent.fijarFiltrosConsulta();

    this.personasRelacionComponent.mfiltros.pk_csolicitud = this.csolicitud;
    this.personasRelacionComponent.fijarFiltrosConsulta();

    this.segurosComponent.mfiltros.pk_csolicitud = this.csolicitud;
    this.segurosComponent.fijarFiltrosConsulta();

    this.gastosLiquidacionComponent.mfiltros.pk_csolicitud = this.csolicitud;
    this.gastosLiquidacionComponent.fijarFiltrosConsulta();

    this.garantias.mfiltros.pk_csolicitud = this.csolicitud;
    this.garantias.fijarFiltrosConsulta();
  }

  validaFiltrosConsulta(): boolean {
    return this.solicitudComponent.validaFiltrosRequeridos() && this.datosComponent.validaFiltrosRequeridos()
      && this.cuentasDebitoComponent.validaFiltrosRequeridos() && this.personasRelacionComponent.validaFiltrosRequeridos()
      && this.segurosComponent.validaFiltrosRequeridos() && this.gastosLiquidacionComponent.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    this.solicitudComponent.postQuery(resp);
    this.datosComponent.postQuery(resp);
    this.cuentasDebitoComponent.postQuery(resp);
    this.personasRelacionComponent.postQuery(resp);
    this.segurosComponent.postQuery(resp);
    this.gastosLiquidacionComponent.postQuery(resp);
    this.garantias.postQuery(resp);

    if (this.csolicitud !== 0) {
      this.editable = false;
    }
    this.mcampos.csolicitud = this.solicitudComponent.registro.pk;
    this.solicitudComponent.mfiltros.cpersona = this.solicitudComponent.registro.cpersona;
    this.solicitudComponent.mcampos.gastosliquidacion = this.gastosLiquidacionComponent.mcampos.totalgastos;
    this.solicitudComponent.mcampos.gastosfinanciar = this.gastosLiquidacionComponent.mcampos.totalfinanciar;
    this.datosComponent.mcampos.cpersona = this.solicitudComponent.registro.cpersona;
    this.cuentasDebitoComponent.mcampos.cpersona = this.solicitudComponent.registro.cpersona;
    this.personasRelacionComponent.mcampos.cpersona = this.solicitudComponent.registro.cpersona;
    this.segurosComponent.mcampos.cpersona = this.solicitudComponent.registro.cpersona;
    this.gastosLiquidacionComponent.mcampos.cpersona = this.gastosLiquidacionComponent.registro.cpersona;
    this.garantias.mcampos.cpersona = this.solicitudComponent.registro.cpersona;

    this.tablaAmortizacionComponent.consultar();


    this.scoreComponet.mcampos.csolicitud = this.mcampos.csolicitud;
    this.scoreComponet.consultar();


    // Llenar datos de producto para los documentos y consultar documentos
    this.tramiteDatosComponent.initDocumentosRequisitos(this.solicitudComponent);

    if (this.tran == 190) { // aprobacion riesgo ambiental
      if (this.datosComponent.registro.cnivelriesgosaras == "E") {
        this.tramiteDatosComponent.laccionestarea = this.tramiteDatosComponent.laccionestarea.filter(o => { return o.value != "A" })
      }
    }

    if (!this.estaVacio(resp.FGENERASOLICITUD)) {
      this.mcampos.fingreso = resp.TCARSOLICITUD.fingreso;
      this.mcampos.paramFechaSolicituNueva = resp.FGENERASOLICITUD.numero;
    }

    if (!this.estaVacio(resp.FGENERASOLICITUDACTA48)) {
      this.mcampos.fingreso = resp.TCARSOLICITUD.fingreso;
      this.mcampos.paramFechaSolicitudNuevaActa48 = resp.FGENERASOLICITUDACTA48.numero;
    }

    if (this.mod === 7 && this.tran === 122) {
      this.datosGeneralesComponent.postQuery(resp);
    }

  }

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    if ((this.tran === 120 || this.tran === 122) && this.mcampos.csolicitud === undefined) {
      super.mostrarMensajeError('INGRESE SOLICITUD A APROBAR');
      return;
    }
    // Permite grabar cambios en aprobar comite
    // if (this.tran === 120 && this.estaVacio(this.componentebpm.componenteprincipal.bpmresultadotarea)) {
    if ((this.tran === 120 || this.tran === 122) && this.estaVacio(this.tramiteDatosComponent.bpmresultadotarea)) {
      this.rqMantenimiento.ctransaccion = 119;
    } else {
      this.rqMantenimiento.ctransaccion = this.tran;
    }

    if (!this.estaVacio(this.mcampos.csolicitud)) {
      this.rqMantenimiento.csolicitud = this.mcampos.csolicitud;
    }
    if (this.solicitudComponent.registro.cfrecuecia === 0) {
      this.rqMantenimiento.plazo = this.solicitudComponent.mcampos.plazo;
    }

    let usuarioLogeado = this.appService.dtoServicios.mradicacion.cusuario;
    let usuarioIngresoCredito = this.solicitudComponent.registro.cusuarioingreso;
    if (usuarioLogeado === usuarioIngresoCredito && this.tramiteDatosComponent.bpmresultadotarea !== 'C' && (this.tran === 120 || this.tran === 122)) {
      super.mostrarMensajeError('EL USUARIO QUE INGRESÓ LA SOLICITUD (' + usuarioIngresoCredito + ') NO PUEDE FINALIZAR EL CRÉDITO ');
      return;
    }

    this.solicitudComponent.actualizarfvencimientoseg();

    super.addMantenimientoPorAlias(this.solicitudComponent.alias, this.solicitudComponent.getMantenimiento(1));
    super.addMantenimientoPorAlias(this.datosComponent.alias, this.datosComponent.getMantenimiento(2));
    super.addMantenimientoPorAlias(this.cuentasDebitoComponent.alias, this.cuentasDebitoComponent.getMantenimiento(3));
    super.addMantenimientoPorAlias(this.personasRelacionComponent.alias, this.personasRelacionComponent.getMantenimiento(4));
    super.addMantenimientoPorAlias(this.segurosComponent.alias, this.segurosComponent.getMantenimiento(5));
    super.addMantenimientoPorAlias(this.garantias.alias, this.garantias.getMantenimiento(6));
    // Para Tramite y documentos del tramite
    this.rqMantenimiento = this.tramiteDatosComponent.previoGrabarTramite(this.rqMantenimiento);
    //this.componentedocs = this.tramiteDatosComponent.getComponenteDocumentos();
    if (!this.tramiteDatosComponent.getValidarRequisitos(this.componentehijo, this.rqMantenimiento)) {
      return;
    }

    super.grabar({ baseurl: environment.ZIMA_TRAMITES_API });
  }

  public crearDtoMantenimiento() {
    // No existe para el padre
  }

  validaGrabar() {
    return this.solicitudComponent.validaGrabar() && this.datosComponent.validaGrabar() &&
      this.cuentasDebitoComponent.validaGrabar() && this.personasRelacionComponent.validaGrabar() &&
      this.segurosComponent.validaGrabar() && this.garantias.validaGrabar();
  }

  public postCommit(resp: any) {
    if (resp.od == 'OK') {
      this.mcampos.csolicitud = resp.csolicitud;
      this.csolicitud = resp.csolicitud;
    }

    this.solicitudComponent.postCommit(resp, this.getDtoMantenimiento(this.solicitudComponent.alias));
    this.datosComponent.postCommit(resp, this.getDtoMantenimiento(this.datosComponent.alias));
    this.cuentasDebitoComponent.postCommit(resp, this.getDtoMantenimiento(this.cuentasDebitoComponent.alias));
    this.personasRelacionComponent.postCommit(resp, this.getDtoMantenimiento(this.personasRelacionComponent.alias));
    this.segurosComponent.postCommit(resp, this.getDtoMantenimiento(this.segurosComponent.alias));
    this.garantias.postCommit(resp, this.getDtoMantenimiento(this.garantias.alias));

    this.tramiteDatosComponent.procesarPostCommit(resp);
  }

  /**Muestra lov de personas */
  mostrarLovPersona(): void {
    this.lovPersonas.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovPersonaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.cpersona = reg.registro.cpersona;

      this.solicitudComponent.registro.cpersona = reg.registro.cpersona;
      this.solicitudComponent.mfiltros.cpersona = reg.registro.cpersona;
      this.solicitudComponent.registro.mdatos.identificacion = reg.registro.identificacion;

      this.datosComponent.mcampos.cpersona = reg.registro.cpersona;
      this.cuentasDebitoComponent.mcampos.cpersona = reg.registro.cpersona;
      this.personasRelacionComponent.mcampos.cpersona = reg.registro.cpersona;
      this.segurosComponent.mcampos.cpersona = reg.registro.cpersona;
      this.garantias.mcampos.cpersona = reg.registro.cpersona;

      this.mcampos.nombre = reg.registro.nombre;
      this.csolicitud = 0;
      this.mcampos.csolicitud = null;
    }
  }

  /**Muestra lov de Solicitudes */
  mostrarLovSolicitud(): void {
    if (this.estaVacio(this.mcampos.cpersona)) {
      this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
      return;
    }
    this.lovSolicitudes.mfiltros.cestatussolicitud = 'ING';
    if (this.tran === '100') {
      // completar estatus solicitud por transaccion.
    }
    this.lovSolicitudes.mfiltros.cpersona = this.mcampos.cpersona;
    this.lovSolicitudes.consultar();
    this.lovSolicitudes.showDialog();

  }

  /**Retorno de lov de solicitudes. */
  fijarLovSolicitudSelec(reg: any): void {
    this.mcampos.csolicitud = reg.registro.csolicitud;
    this.csolicitud = reg.registro.csolicitud;
    this.consultar();
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const mfiltrosProd: any = { pk_cmodulo: 7 };
    const consultaProd = super.crearConsulta('TgenProducto', 'Y', 't.nombre', mfiltrosProd, {});
    consultaProd.cantidad = 100;
    this.addConsultaCatalogos('PRODUCTO', consultaProd, this.solicitudComponent.lproducto, super.llenaListaCatalogo, 'pk.cproducto');

    const mfiltrosTipoProd: any = { pk_cmodulo: 7 };
    const consultaTipoProd = super.crearConsulta('TcarProducto', 'Y', 't.nombre', mfiltrosTipoProd, {});
    consultaTipoProd.cantidad = 100;
    this.addConsultaCatalogos('TIPOPRODUCTO', consultaTipoProd, this.solicitudComponent.ltipoproducto, this.llenarTipoProducto, '', this.componentehijo);

    const consultaFrec = super.crearConsulta('TgenFrecuencia', 'Y', 't.nombre', {}, {});
    consultaFrec.cantidad = 100;
    this.addConsultaCatalogos('FRECUENCIAS', consultaFrec, this.solicitudComponent.lfrecuenciainteres, super.llenaListaCatalogo, 'pk');

    const consultaTipoTamortizacion = super.crearConsulta('TcarTipoTablaAmortizacion', 'Y', 't.nombre', {}, {});
    consultaTipoTamortizacion.cantidad = 100;
    this.addConsultaCatalogos('TIPOTABLAAMORTIZACION', consultaTipoTamortizacion, this.solicitudComponent.ltablaamortizacion, super.llenaListaCatalogo, 'pk');

    const consultaBaseCalculo = super.crearConsulta('TgenBaseCalculo', 'Y', 't.nombre', {}, {});
    consultaBaseCalculo.cantidad = 100;
    this.addConsultaCatalogos('BASECALCULO', consultaBaseCalculo, this.solicitudComponent.lbasecalculo, super.llenaListaCatalogo, 'pk');

    const mfiltrosClaseCred: any = { pk_ccatalogo: 207, activo: true };
    const consultaClaseCred = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', mfiltrosClaseCred, {});
    consultaClaseCred.cantidad = 50;
    this.addConsultaCatalogos('CLASECREDITO', consultaClaseCred, this.datosComponent.lclasecredito, super.llenaListaCatalogo, 'pk.cdetalle');

    const mfiltrosDestino: any = { pk_ccatalogo: 9366 };
    const consultaDestino = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', mfiltrosDestino, {});
    consultaDestino.cantidad = 50;
    this.addConsultaCatalogos('DESTINOFIN', consultaDestino, this.datosComponent.ldestinofinanciero, super.llenaListaCatalogo, 'pk.cdetalle');

    const consultaEtnia = super.crearConsulta('TcarEtniaDestino', 'Y', 't.nombre', {}, {});
    consultaEtnia.cantidad = 50;
    this.addConsultaCatalogos('ETNIA', consultaEtnia, this.datosComponent.letnia, super.llenaListaCatalogo, 'pk');

    const consultaClaseGar = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, { pk_ccatalogo: 9380 });
    consultaClaseCred.cantidad = 50;
    this.addConsultaCatalogos('CLASEGARANTIA', consultaClaseGar, this.solicitudComponent.lclasegarantia, super.llenaListaCatalogo, 'pk.cdetalle');

    const consultaMotivoNegacion = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, { pk_ccatalogo: 9418 });
    consultaMotivoNegacion.cantidad = 50;
    this.addConsultaCatalogos('MOTIVONEGACION', consultaMotivoNegacion, this.solicitudComponent.lmotivonegacion, super.llenaListaCatalogo, 'pk.cdetalle');

    if (this.mod === 7 && this.tran === 122) {
      const consTranspSostenible = super.crearConsulta("TgenCatalogoDetalle", "Y", "t.nombre", null, null, { pk_ccatalogo: 9480 });
      consTranspSostenible.cantidad = 50;
      this.addConsultaCatalogos("CDETTRANSSOTENIBLE", consTranspSostenible, this.datosGeneralesComponent.ltranspSostenible, null, "pk.cdetalle");

      const consEficienciaEnergetica = super.crearConsulta("TgenCatalogoDetalle", "Y", "t.nombre", null, null, { pk_ccatalogo: 9481 });
      consEficienciaEnergetica.cantidad = 50;
      this.addConsultaCatalogos("CDETEENERGETICA", consEficienciaEnergetica, this.datosGeneralesComponent.leficienciaEnergetica, null, "pk.cdetalle");

      const consEconomiaCircular = super.crearConsulta("TgenCatalogoDetalle", "Y", "t.nombre", null, null, { pk_ccatalogo: 9482 });
      consEconomiaCircular.cantidad = 50;
      this.addConsultaCatalogos("CDETECIRCULAR", consEconomiaCircular, this.datosGeneralesComponent.leconomiaCircular, null, "pk.cdetalle");
    }

    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos(resp: any) {
    if (this.mod === 7 && this.tran === 122) {
      this.datosGeneralesComponent.postQueryCatalogos(resp);
    }
  }

  public llenarTipoProducto(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
    this.componentehijo.solicitudComponent.ltipoproductototal = pListaResp;
  }

  public dialogoMotivosNegacionCredito(event: any) {

    // if (this.componentebpm.bpmresultadotarea != "N") return this.grabarEjecutarBpm(event); // Diferente a N procede a ejecutar
    if (this.tramiteDatosComponent.bpmresultadotarea != "N") return this.grabarEjecutarBpm(event); // Diferente a N procede a ejecutar

    if (event.resultado != true) return this.grabarEjecutarBpm(event); // False no graba

    if (this.tran == 190) { // evita consultar motivo en transaccion 7-190
      this.confirmarMotivo();
      return;
    }

    this.mostrarMotivosNegacion = true;
  }

  public confirmarMotivo() {
    this.solicitudComponent.registro.motivonegacionccatalogo = 9418;
    this.grabarEjecutarBpm({ resultado: true });
    this.mostrarMotivosNegacion = false;
  }

  descargarReporteSolicitud(): void {
    if (this.estaVacio(this.mcampos.fingreso)) {
      this.mostrarMensajeError("FECHA DE INGRESO DE SOLICITUD REQUERIDA PARA GENERAR REPORTE");
      return;
    }
    let nivelCreacionSolicitud: string = '';
    if (this.mcampos.paramFechaSolicituNueva != undefined
      && this.mcampos.paramFechaSolicitudNuevaActa48 != undefined
      && (this.mcampos.fingreso >= this.mcampos.paramFechaSolicituNueva && this.mcampos.fingreso < this.mcampos.paramFechaSolicitudNuevaActa48)) {
      nivelCreacionSolicitud = 'N2';
    } else if (this.mcampos.paramFechaSolicitudNuevaActa48 != undefined
      && this.mcampos.fingreso >= this.mcampos.paramFechaSolicitudNuevaActa48) {
      nivelCreacionSolicitud = 'N3';
    } else {
      nivelCreacionSolicitud = 'N1';
    }

    this.asignaReporteSolicitud(nivelCreacionSolicitud);

    if (this.csolicitud == undefined) {
      const msgs = [];
      msgs.push({ id: uuidv4(), severity: 'error', summary: "No existe el código de la solicitud." });
      this.appService.dtoServicios.mostrarMensaje(this.tabid, false, msgs);
    } else {
      this.solicitud.encerar();
      this.solicitud.nombreArchivo = 'SOLICITUD_' + this.csolicitud;
      // Agregar parametros
      this.solicitud.parametros.coperacion = '';
      this.solicitud.parametros.cpersona = this.solicitudComponent.registro.cpersona + '|long';
      this.solicitud.parametros.csolicitud = this.csolicitud + '|long';
      this.solicitud.generaReporteCore();
    }

  }

  actualizarRegistroAuxiliar(event: any) {
    if ('estado' in event) {
      if (this.estaVacio(event.estado) || event.estado === 'postQuery') {
        this.tramiteDatosComponent.actualizarListas(event);
        return;
      }

      if (this.estaVacio(event.registros)) {
        return;
      }

      this.tramiteDatosComponent.actualizarListas(event);
      let registro: any = event.registros;

      if (event.estado === 'actualizar' && registro.esnuevo) {
        this.tramiteDatosComponent.ejecutarMantenimientoTramiteRequisitos(registro, this.csolicitud, this.solicitudComponent);
      }

      if (event.estado === 'eliminar') {
        this.tramiteDatosComponent.ejecutarMantenimientoTramiteRequisitos(registro, this.csolicitud, this.solicitudComponent, true);
      }
    }
  }

  asignaReporteSolicitud(nivel: any) {
    let nReporteJasper: string = '';
    switch (nivel) {
      case 'N3':
        if (this.solicitudComponent.registro.mdatos.tipodepersona === 'N') {
          nReporteJasper = '7/solicitudcreditotres.jasper';
        } else {
          nReporteJasper = '7/solicitudcreditojuridicotres.jasper';
        }
        this.solicitud.nombreReporteJasper = nReporteJasper;
        break;
      case 'N2':
        if (this.solicitudComponent.registro.mdatos.tipodepersona === 'N') {
          nReporteJasper = '7/solicitudcreditodos.jasper';
        } else {
          nReporteJasper = '7/solicitudcreditojuridicodos.jasper';
        }
        this.solicitud.nombreReporteJasper = nReporteJasper;
        break;
      default:
        if (this.solicitudComponent.registro.mdatos.tipodepersona === 'N') {
          nReporteJasper = '7/solicitudcredito.jasper';
        } else {
          nReporteJasper = '7/solicitudcreditojuridico.jasper';
        }
        this.solicitud.nombreReporteJasper = nReporteJasper;
        break;
    }
  }
}
