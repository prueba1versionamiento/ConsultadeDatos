import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem, ConfirmationService } from 'primeng/api';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { PersonaDetalleComponent } from '../submodulos/_personaDetalle.component';
import { SolicitudComponent } from '../submodulos/_solicitud.component';
import { GaugeComponent } from '../submodulos/_gauge.component';
import { environment } from 'src/environments/environment';
import { ValidacionListasNegrasComponent } from '@cima/util/shared/componentes/validacionListasNegras.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { v4 as uuidv4 } from 'uuid';
import { SharedModule } from '../../../../../util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { ChartModule, HIGHCHARTS_MODULES } from 'angular-highcharts';
import more from 'highcharts/esm/highcharts-more.src';
import HighchartsSolidGauge from 'highcharts/esm/modules/solid-gauge.src';

@Component({
  selector: 'app-precalificacion',
  templateUrl: 'precalificacion.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent, ChartModule, JasperModule, GaugeComponent, SolicitudComponent, PersonaDetalleComponent],
  providers: [
    { provide: HIGHCHARTS_MODULES, useFactory: () => [more, HighchartsSolidGauge] }
  ]
})
export class PrecalificacionComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovPersonasComponent, { static: true })
  private lovPersonas: LovPersonasComponent;

  @ViewChild(PersonaDetalleComponent, { static: true })
  personaDetalleComponent: PersonaDetalleComponent;

  @ViewChild(SolicitudComponent, { static: true })
  solicitudComponent: SolicitudComponent;

  @ViewChild(ValidacionListasNegrasComponent, { static: true })
  private validalistasnegras: ValidacionListasNegrasComponent;

  @ViewChild(GaugeComponent, { static: true })
  gauge: GaugeComponent;

  @ViewChild(JasperComponent, { static: false })
  public jasper: JasperComponent;

  public lagencias: SelectItem[] = [{ label: '...', value: null }];

  public lagenciastotal: any = [];

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];

  public listasnegras: any = [];

  public listasvinculados: any = [];

  public mostrarDialogoVinculaciones = false;

  public iniciarsolicitud = true;

  public digitalizarDocumentos: boolean = false;

  public digitalizarDocumentosCheck: boolean = false;

  public tipopersona: string = "N";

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
    delete this.solicitudComponent.registro.score;
    delete this.solicitudComponent.registro.cuposugerido;
    delete this.solicitudComponent.capacidadPagoMensaje;
    delete this.solicitudComponent.registro.resultadoevaluacion;
    delete this.solicitudComponent.registro.tipodeproducto;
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

    this.solicitudComponent.registro.cpersona = this.mcampos.cpersona;

    this.solicitudComponent.selectRegistro(this.solicitudComponent.registro);
    this.solicitudComponent.actualizar();

    if (!this.validaGrabar()) {
      return;
    }

    if (this.estaVacio(this.mcampos.csolicitud)) {
      super.addMantenimientoPorAlias(this.solicitudComponent.alias, this.solicitudComponent.getMantenimiento(1));
      super.grabar({ multiplecommit: true, baseurl: environment.ZIMA_TRAMITES_API });
    } else {
      this.mostrarMensajeError('TRANSACCION YA DUPLICADA')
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

    if (this.estaVacio(this.solicitudComponent.registro.csucursal) || this.estaVacio(this.solicitudComponent.registro.cagencia)) {
      this.mostrarMensajeError('SELECCIONAR SUCURSAL Y AGENCIA.')
      return false
    }

    if (this.iniciarsolicitud) {

      if (this.solicitudComponent.registro.resultadoevaluacion == null) {
        this.mostrarMensajeError('FALTA CONSULTA DE SCORE')
        return false
      }

      if (this.solicitudComponent.registro.tipodeproducto == null) {
        this.mostrarMensajeError(this.solicitudComponent.capacidadPagoMensaje)
        return false
      }

      if (this.estaVacio(this.solicitudComponent.registro.score)) {
        this.solicitudComponent.registro.score = 0;//se agrega por defecto de valor de 0
        this.solicitudComponent.registro.esexepcion = true
        // this.mostrarMensajeError('FALTA DATO DE SCORE')
        return true
      }

    }

    return true
  }


  public postCommit(resp: any) {
    // consulta equifax
    if (this.rqMantenimiento.ctransaccion === 90) {
      if (resp.cod === 'OK') {
        this.gauge.postQuery(resp);
        if (!this.estaVacio(resp.RESPEQUIFAX)) {
          this.solicitudComponent.registro.score = resp.RESPEQUIFAX.ScoreDeudor;
          this.solicitudComponent.registro.cuposugerido = resp.RESPEQUIFAX.CupoSugerido;
          this.solicitudComponent.capacidadPagoMensaje = resp.RESPEQUIFAX.capacidadPagoMensaje;
          this.solicitudComponent.registro.resultadoevaluacion = resp.RESPEQUIFAX.ResultadoEvaluacion;
          this.solicitudComponent.registro.tipodeproducto = resp.RESPEQUIFAX.TipodeProducto;
          this.solicitudComponent.registro.ctipoproducto = resp.RESPEQUIFAX.ProductoPK.ctipoproducto;
          if (this.tran == 102)
            this.iniciarsolicitud = false;
          else
            this.iniciarsolicitud = true;
        }
      }
      return;
    }

    this.solicitudComponent.postCommit(resp, this.getDtoMantenimiento(this.solicitudComponent.alias));
    if (this.rqMantenimiento.ctransaccion === 100) {
      if (resp.cod === 'OK') {
        this.mcampos.csolicitud = resp.csolicitud;
      }
    }

    this.listasnegras = [];
    if (!this.estaVacio(resp.LISTASNEGRAS)) {
      this.listasnegras = resp.LISTASNEGRAS;
      this.validalistasnegras.validarlistas(resp);
    }

    this.listasvinculados = [];
    if (!this.estaVacio(resp.LISTASVINCULADOS)) {
      this.listasvinculados = resp.LISTASVINCULADOS;
      if (resp.cod === 'PER-017') {
        this.mostrarDialogoVinculaciones = true;
      }
    }
  }

  consultaScoreEquifax(): void {
    this.iniciarsolicitud = false;
    if (!this.validaGrabar()) {
      return;
    }
    this.lmantenimiento = [];

    this.rqMantenimiento.CODMODULOORIGEN = this.mod;
    this.rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
    this.rqMantenimiento.cmodulo = 37;
    this.rqMantenimiento.ctransaccion = 90;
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

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
    consultaSucursal.cantidad = 100;
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

    const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
    consultaAgencia.cantidad = 500;
    this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);

    const consultaMoneda = super.crearConsulta('TgenMoneda', 'Y', 't.nombre', {}, {});
    consultaMoneda.cantidad = 100;
    this.addConsultaCatalogos('MONEDA', consultaMoneda, this.solicitudComponent.lmoneda, super.llenaListaCatalogo, 'pk');

    const mfiltrosProd: any = { pk_cmodulo: 37, activo: true };
    const consultaProd = super.crearConsulta('TgenProducto', 'Y', 't.nombre', mfiltrosProd, null);
    consultaProd.cantidad = 50;
    this.addConsultaCatalogos('PRODUCTO', consultaProd, this.solicitudComponent.lproducto, super.llenaListaCatalogo, 'pk.cproducto');

    const mfiltrosTipoProd: any = { pk_cmodulo: 37, activo: true };
    const consultaTipoProd = super.crearConsulta('TgenTipoProducto', 'Y', 't.pk.ctipoproducto', mfiltrosTipoProd, {});
    consultaTipoProd.cantidad = 100;
    this.addConsultaCatalogos('TIPOPRODUCTO', consultaTipoProd, this.solicitudComponent.ltipoproducto, super.llenaListaCatalogo, 'pk.ctipoproducto');


    //PARAMETRIZACION DIGITALIZACION DE DOCUMENTOS
    const mfiltroparametros = {
      "pk_codigo": "DIGITALIZAR_DOCUMENTOS"
    };
    const consultaDigDocumentos = super.crearConsulta('TtcrParametros', 'Y', 't.nombre', mfiltroparametros, null, null);
    this.addConsultaCatalogos('TTCRPARAMETROS', consultaDigDocumentos, null, null);

    this.ejecutarConsultaCatalogos();
  }

  /**Manejo respuesta de consulta de catalogos. */
  private postQueryCatalogos(resp: any) {
    if (resp.cod === 'OK') {

      let ldigdocumentos = resp.TTCRPARAMETROS;
      if (ldigdocumentos && ldigdocumentos.length > 0) {
        this.digitalizarDocumentos = ldigdocumentos[0].texto === 'true' ? true : false;
      } else {
        this.digitalizarDocumentos = false;
      }

      if (resp.TIPOPRODUCTO.length > 0) {
        this.solicitudComponent.registro.ctipoproducto = resp.TIPOPRODUCTO[0].pk.ctipoproducto
      }
      if (resp.PRODUCTO.length > 0) {
        this.solicitudComponent.registro.cproducto = resp.TIPOPRODUCTO[0].pk.cproducto
      }
      if (resp.MONEDA.length > 0) {
        this.solicitudComponent.registro.cmoneda = resp.MONEDA[0].pk
      }

    }
    this.lconsulta = [];
  }

  public llenarAgencia(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
    this.componentehijo.solicitudComponente.lagenciastotal = pListaResp;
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

    this.solicitudComponent.registro.cagencia = this.lagencias[0].value;
    this.solicitudComponent.registro.csucursal = csucursal;
  }

  /** para mostrar lov de personas */
  mostrarLovPersonas(): void {
    this.lovPersonas.showDialog();
  }

  /** fijar valores seleccionado de persona */
  fijarLovPersonasSelec(reg: any): void {
    if (reg.registro !== undefined) {

      this.tipopersona = reg.registro.tp;
      if (this.tipopersona === 'N') {
        this.solicitudComponent.registro.firmadigital = this.digitalizarDocumentos ? reg.registro.firmadigital : false;
      } else {
        this.solicitudComponent.registro.firmadigital = false;
      }

      try {
        var fechaNacimientoValida = false;
        if (reg.registro.tipoidentificacion === 'C') {
          if (reg.registro.fnacimiento == null) {
            const msgs = [];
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
            const msgs = [];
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
          this.solicitudComponent.mfiltros.cpersona = reg.registro.cpersona;
          this.mcampos.nombre = reg.registro.nombre;

          this.mcampos.npersona = reg.registro.nombre;
          this.mcampos.cpersona = reg.registro.cpersona;
          this.mcampos.identificacion = reg.registro.identificacion;
          this.mfiltrosigual.identificacion = this.mcampos.identificacion;
          this.consultar();
        }
      } catch (error) {
        const msgs = [];
        msgs.push({ id: uuidv4(), severity: 'error', summary: "Problemas al obtener la edad del socio." });
        this.appService.dtoServicios.mostrarMensaje(this.tabid, false, msgs);
      }
    }
  }

  descargarReporte(): void {

    this.jasper.nombreReporteJasper = '37/aval_datos.jasper';
    this.jasper.nombreArchivo = 'Solicitud Credito';
    this.jasper.parametros.identificacion = this.mcampos.identificacion;
    this.jasper.parametros.tipo = "AV";
    this.jasper.generaReporteCore();
  }

}
