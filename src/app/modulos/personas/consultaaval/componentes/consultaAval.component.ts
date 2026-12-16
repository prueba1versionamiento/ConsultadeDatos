import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem, ConfirmationService } from 'primeng/api';
import { PersonaDetalleComponent } from '../submodulos/_personaDetalle.component';
import { GaugeComponent } from '../submodulos/_gauge.component';
import { environment } from 'src/environments/environment';
import { ValidacionListasNegrasComponent } from '@cima/util/shared/componentes/validacionListasNegras.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovPersonasComponent } from '../../lov/personas/componentes/lov.personas.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { SharedModule } from '@cima/util/shared/shared.module';
import { ChartModule, HIGHCHARTS_MODULES } from 'angular-highcharts';
import more from 'highcharts/esm/highcharts-more.src';
import HighchartsSolidGauge from 'highcharts/esm/modules/solid-gauge.src';
import { v4 as uuidv4 } from 'uuid';
import { Message } from '@cima/libreria/Message';


@Component({
  selector: 'app-consultaaval',
  templateUrl: 'consultaaval.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent, JasperModule, GaugeComponent, PersonaDetalleComponent, ChartModule],
  providers: [
    { provide: HIGHCHARTS_MODULES, useFactory: () => [more, HighchartsSolidGauge] }
  ]
})
export class ConsultaAvalComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovPersonasComponent, { static: true })
  private lovPersonas: LovPersonasComponent;

  @ViewChild(PersonaDetalleComponent, { static: true })
  personaDetalleComponent: PersonaDetalleComponent;

  @ViewChild(ValidacionListasNegrasComponent, { static: true })
  private validalistasnegras: ValidacionListasNegrasComponent;

  @ViewChild(GaugeComponent, { static: true })
  gauge: GaugeComponent;

  @ViewChild(JasperComponent, { static: false })
  public jasper: JasperComponent;

  @ViewChild(JasperComponent, { static: false })
  public jasperAutorizacion: JasperComponent;

  public lagencias: SelectItem[] = [{ label: '...', value: null }];

  public lagenciastotal: any = [];

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];

  public listasnegras: any = [];

  public listasvinculados: any = [];

  public mostrarDialogoVinculaciones = false;

  public mostrarreporte = false;

  public mostrarconsentimiento = false;

  public digitalizarDocumentos: boolean = false;

  public digitalizarDocumentosCheck: boolean = false;

  public tipopersona: string = "N";

  // Detalle de operaciones vigentes
  public operacionesVigentesCooperativa: any[] = [];
  public operacionesVigentesBanco: any[] = [];
  public mostrarDialogoDetalle = false;
  public tituloDialogoDetalle = '';
  public detalleOperaciones: any[] = [];
  public columnasDetalle: any[] = [];
  public totalSaldoDetalle: number = 0;

  // Proxies para acciones-consulta: cada uno expone consultar() que abre el detalle del tipo correspondiente
  public accionDetalleBanco: any = { consultar: () => this.verDetalleOperaciones('banco') };
  public accionDetalleCooperativa: any = { consultar: () => this.verDetalleOperaciones('cooperativa') };
  public accionDetalleVencido: any = { consultar: () => this.verDetalleOperaciones('vencido') };

  constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
    super(router, appService, 'ABSTRACT', 'PRECALIFICACIONSOLICITUD', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
    this.consultarCatalogos();
    this.digitalizarDocumentosCheck = environment.TTCR_DIG_DOCUMENTO;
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
    this.gauge.llenaDatos(1);
    super.consultar();
  }

  public crearDtoConsulta() {
    this.fijarFiltrosConsulta();

    const conPersonaDetalle = this.personaDetalleComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.personaDetalleComponent.alias, conPersonaDetalle);

  }

  private fijarFiltrosConsulta() {
    this.personaDetalleComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
    this.personaDetalleComponent.fijarFiltrosConsulta();
  }

  validaFiltrosConsulta(): boolean {
    if (this.estaVacio(this.mcampos.cpersona)) {
      this.mostrarMensajeError('FALTA SELECCIONAR PERSONA')
      return false
    }
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    this.personaDetalleComponent.postQuery(resp);

    if (this.estaVacio(resp.DETALLE)) {
      return this.mostrarMensajeError('LA PERSONA QUE CONSULTA NO SE ENCUENTRA REGISTRADA')
    }
    this.descargarAutorizacion();
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {

    this.lmantenimiento = []; // Encerar Mantenimiento

    this.rqMantenimiento.CODMODULOORIGEN = this.mod;
    this.rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
    this.rqMantenimiento.cmodulo = 37;
    this.rqMantenimiento.ctransaccion = 100;
    this.rqMantenimiento.cpersona = this.mcampos.cpersona;

    if (!this.validaGrabar()) {
      return;
    }


  }

  public crearDtoMantenimiento() {
    // No existe para el padre
  }

  validaGrabar() {
    if (this.estaVacio(this.mcampos.cpersona)) {
      this.mostrarMensajeError('FALTA SELECCIONAR PERSONA')
      return false
    }

    return true
  }

  public postCommit(resp: any) {
    // consulta equifax
    if (this.rqMantenimiento.ctransaccion === 2004) {
      if (resp.cod === 'OK') {
        this.gauge.postQuery(resp);
        if (!this.estaVacio(resp.RESPAVAL)) {
          this.registro.score = resp.RESPAVAL.ScoreDeudor;
          this.registro.montocastigo = resp.RESPAVAL.montocastigo;
          this.registro.montojudicial = resp.RESPAVAL.montojudicial;
          this.registro.montobancos = resp.RESPAVAL.montobancos;
          this.registro.montocooperativas = resp.RESPAVAL.montocooperativas;
          this.registro.montotarjetas = resp.RESPAVAL.montotarjetas;
          this.registro.deudatotal = resp.RESPAVAL.deudatotal;
          this.registro.operacionesvigentes = resp.RESPAVAL.operacionesvigentes;
          this.registro.operacionesvencidas = resp.RESPAVAL.operacionesvencidas;
          this.registro.valorvencidototal = resp.RESPAVAL.valorvencidototal;
          this.mostrarreporte = true;

          // Almacenar listas de detalle de operaciones
          this.operacionesVigentesCooperativa = resp.operacionesVigentesCooperativa || [];
          this.operacionesVigentesBanco = resp.operacionesVigentesBanco || [];
        }
      }
      return;
    }


  }

  consultaScoreEquifax(): void {
    this.mostrarreporte = false;
    if (!this.validaGrabar()) {
      return;
    }
    this.lmantenimiento = [];

    this.rqMantenimiento.CODMODULOORIGEN = this.mod;
    this.rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
    this.rqMantenimiento.cmodulo = 3;
    this.rqMantenimiento.ctransaccion = 2004;
    this.rqMantenimiento.cpersona = this.mcampos.cpersona;

    super.grabar({ multiplecommit: true });
  }

  registrarVerificacionListasNegras(event: any): void {
    this.lmantenimiento = [];

    this.rqMantenimiento.CODMODULOORIGEN = this.mod;
    this.rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
    this.rqMantenimiento.cmodulo = 3;
    this.rqMantenimiento.ctransaccion = 13;
    this.rqMantenimiento.cpersona = this.mcampos.cpersona;
    this.validalistasnegras.cargarMantenimiento(event, this.rqMantenimiento);
    super.grabar();
  }

  cancelarDialogoVinculacionesFamiliares() {
    this.mostrarDialogoVinculaciones = false;
  }

  cambiaCheckVinculacionesFamiliares(reg) {
    if (reg.seleccionado) {
      for (const item of this.listasvinculados) {
        if (item.cpersonavinc !== reg.cpersonavinc) {
          item.seleccionado = false;
        }
      }
    }
  }

  registrarVerificacionListasVinculados(): void {
    let existeSeleccionado = false;
    let itemSeleccionado = null;
    for (const item of this.listasvinculados) {
      if (item.seleccionado) {
        existeSeleccionado = true;
        itemSeleccionado = item;
        break;
      }
    }

    if (!existeSeleccionado) {
      this.mostrarMensajeError('DEBE ELEGIR UNA VINCULACION FAMILIAR');
      return;
    }

    this.mostrarDialogoVinculaciones = false;
    this.lmantenimiento = [];
    this.rqMantenimiento.CODMODULOORIGEN = this.mod;
    this.rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
    this.rqMantenimiento.cmodulo = 3;
    this.rqMantenimiento.ctransaccion = 15;
    this.rqMantenimiento.cpersona = this.mcampos.cpersona;
    this.rqMantenimiento.itemseleccionado = itemSeleccionado;

    super.grabar();
  }

  /** Abre dialogo de detalle de operaciones vigentes por tipo */
  verDetalleOperaciones(tipo: string): void {
    if (tipo === 'cooperativa') {
      this.tituloDialogoDetalle = 'Detalle Operaciones Vigentes - Cooperativas';
      this.detalleOperaciones = this.operacionesVigentesCooperativa;
      this.columnasDetalle = [
        { field: 'razonSocial', header: 'ACREEDOR' },
        { field: 'tipoDeudorDescripcion', header: 'TIPO DE RIESGO' },
        { field: 'tipoCreditoDescripcion', header: 'TIPO DE CREDITO' },
        { field: 'valorOperacion', header: 'MONTO' },
        { field: 'valorxVencerTotal', header: 'POR VENCER' },
        { field: '', header: 'VENCIDO' },
        { field: 'valorxVencerTotal', header: 'SALDO' },
        { field: 'diasMorosidad', header: 'DIAS DE MORA' },
        { field: 'cuotaEstimadaOperacion', header: 'CUOTA MENSUAL' }
      ];
    } else if (tipo === 'banco') {
      this.tituloDialogoDetalle = 'Detalle Operaciones Vigentes - Bancos';
      this.detalleOperaciones = this.operacionesVigentesBanco;
      this.columnasDetalle = [
        { field: 'razonSocial', header: 'ACREEDOR' },
        { field: 'tipoDeudorDescripcion', header: 'TIPO DE RIESGO' },
        { field: 'tipoCreditoDescripcion', header: 'TIPO DE CREDITO' },
        { field: 'valorOperacion', header: 'MONTO' },
        { field: 'valorxVencerTotal', header: 'POR VENCER' },
        { field: '', header: 'VENCIDO' },
        { field: 'valorxVencerTotal', header: 'SALDO' },
        { field: 'diasMorosidad', header: 'DIAS DE MORA' },
        { field: 'cuotaEstimadaOperacion', header: 'CUOTA MENSUAL' }
      ];
    } else if (tipo === 'vencido') {
      this.tituloDialogoDetalle = 'Detalle Operaciones con Valores Vencidos';
      this.detalleOperaciones = [
        ...this.operacionesVigentesCooperativa,
        ...this.operacionesVigentesBanco
      ];
      this.columnasDetalle = [
        { field: 'razonSocial', header: 'ACREEDOR' },
        { field: 'tipoDeudorDescripcion', header: 'TIPO DE RIESGO' },
        { field: 'tipoCreditoDescripcion', header: 'TIPO DE CREDITO' },
        { field: 'valorOperacion', header: 'MONTO' },
        { field: '', header: 'POR VENCER' },
        { field: 'valorVencidoTotal', header: 'VENCIDO' },
        { field: 'valorxVencerTotal', header: 'SALDO' },
        { field: 'diasMorosidad', header: 'DIAS DE MORA' },
        { field: 'cuotaEstimadaOperacion', header: 'CUOTA MENSUAL' }
      ];
    }
    this.totalSaldoDetalle = this.detalleOperaciones.reduce((sum, op) => sum + (Number(op.valorxVencerTotal) || 0), 0);
    this.mostrarDialogoDetalle = true;
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
    consultaSucursal.cantidad = 100;
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

    const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
    consultaAgencia.cantidad = 500;
    this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);


    this.ejecutarConsultaCatalogos();
  }

  /**Manejo respuesta de consulta de catalogos. */
  private postQueryCatalogos(resp: any) {

    this.lconsulta = [];
  }

  public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
    componente.lagenciastotal = pListaResp;

    if (componente.lsucursales.length > 1) {
      componente.registro.csucursal = this.componentehijo.appService.dtoServicios.mradicacion.csucursal; // 99 por defecto administracion central
      componente.fijarListaAgencias(componente.registro.csucursal, componente);
    }
  }

  fijarListaAgencias(csucursal: any, componente = null) {
    this.lagencias = [];

    for (const i in this.lagenciastotal) {
      if (this.lagenciastotal.hasOwnProperty(i)) {
        const reg: any = this.lagenciastotal[i];
        if (reg !== undefined && reg.value !== null && reg.pk.csucursal === Number(csucursal)) {
          this.lagencias.push({ label: reg.nombre, value: reg.pk.cagencia });
        }
      }
    }

    this.registro.cagencia = this.lagencias[0].value;
    this.registro.csucursal = csucursal;
  }

  /** para mostrar lov de personas */
  mostrarLovPersonas(): void {
    this.lovPersonas.showDialog();
  }

  /** fijar valores seleccionado de persona */
  fijarLovPersonasSelec(reg: any): void {
    if (reg.registro !== undefined) {

      this.tipopersona = reg.registro.tp;

      try {
        var fechaNacimientoValida = false;
        if (reg.registro.tipoidentificacion === 'C') {
          if (reg.registro.fnacimiento == null) {
            const msgs: Message[] = [];
            msgs.push({ id: uuidv4(), severity: 'error', summary: "Registre la Fecha de nacimiento del socio." });
            this.appService.dtoServicios.mostrarMensaje(this.tabid, false, msgs);
          }
          var hoy = new Date();
          var cumpleanos = new Date(reg.registro.fnacimiento);
          var edad = hoy.getFullYear() - cumpleanos.getFullYear();
          var m = hoy.getMonth() - cumpleanos.getMonth();
          if (m < 0 || (m === 0 && hoy.getDate() < cumpleanos.getDate())) {
            edad--;
          }
          if (edad < 18) {
            const msgs: Message[] = [];
            msgs.push({ id: uuidv4(), severity: 'error', summary: "SOCIO MENOR DE EDAD, NO PUEDE ACCEDER A CRÉDITOS." });
            this.appService.dtoServicios.mostrarMensaje(this.tabid, false, msgs);
          } else {
            fechaNacimientoValida = true;
          }
        } else {
          fechaNacimientoValida = true;
        }
        if (fechaNacimientoValida) {
          this.mcampos.cpersona = reg.registro.cpersona;
          this.mcampos.identificacion = reg.registro.identificacion;
          this.mcampos.nombre = reg.registro.nombre;

          this.mcampos.npersona = reg.registro.nombre;
          this.mcampos.cpersona = reg.registro.cpersona;
          this.mcampos.identificacion = reg.registro.identificacion;
          this.mfiltrosigual.identificacion = this.mcampos.identificacion;
          this.consultar();
        }
      } catch (error) {
        const msgs: Message[] = [];
        msgs.push({ id: uuidv4(), severity: 'error', summary: "Problemas al obtener la edad del socio." });
        this.appService.dtoServicios.mostrarMensaje(this.tabid, false, msgs);
      }
    }
  }

  descargarReporte(): void {

    this.jasper.nombreReporteJasper = '3/aval_datos.jasper';
    this.jasper.nombreArchivo = 'Datos Aval ' + this.mcampos.identificacion;
    this.jasper.parametros.identificacion = this.mcampos.identificacion;
    this.jasper.generaReporteCore();
  }

  descargarAutorizacion() {
    this.jasperAutorizacion.nombreReporteJasper = '3/consentimiento_datos_crediticios.jasper';
    this.jasperAutorizacion.nombreArchivo = 'CONSENTIMIENTO_DATOS_CREDITICIOS - ' + this.mcampos.identificacion;
    this.jasperAutorizacion.parametros.cpersona = this.mcampos.cpersona + '|long';
    this.jasper.generaReporteCore();
  }
}