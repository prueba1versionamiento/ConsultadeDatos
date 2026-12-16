import { TablaAmortizacionComponent } from './../submodulos/tablaamortizacion/_tablaAmortizacion.component';
import { DatosGeneralesComponent } from './../submodulos/datosgenerales/_datosGenerales.component';
import { SolicitudComponent } from './../submodulos/datosgenerales/_solicitud.component';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ConfirmationService, SelectItem } from 'primeng/api';
import { environment } from 'src/environments/environment';
import { SharedModule } from '../../../../../util/shared/shared.module';


@Component({
  selector: 'app-cabecera',
  templateUrl: 'cabecera.html',
  standalone: true,
  imports: [SharedModule, DatosGeneralesComponent, SolicitudComponent, TablaAmortizacionComponent],
})
export class CabeceraComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(DatosGeneralesComponent, { static: true })
  datosGeneralesComponent: DatosGeneralesComponent;

  @ViewChild(SolicitudComponent, { static: true })
  solicitudComponent: SolicitudComponent;

  @ViewChild('tablaAmortizacion', { static: true })
  tablaAmortizacionComponent: TablaAmortizacionComponent;


  private csolicitud = 0;

  public lagencias: SelectItem[] = [{ label: '...', value: null }];
  public lagenciastotal: any = [];
  public lsucursales: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
    super(router, appService, 'ABSTRACT', 'CREARSOLICITUDTESORERIA', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
    this.datosGeneralesComponent.lovOperacionVista.buscarporcuenta = false;
    this.datosGeneralesComponent.lovOperacionVista.mostrardatos = false;
    this.consultarCatalogos();
    this.solicitudComponent.consultarCatalogos();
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
    const consultaSoli = this.solicitudComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.solicitudComponent.alias, consultaSoli);
  }

  private fijarFiltrosConsulta() {
    this.solicitudComponent.fijarFiltrosConsulta();
  }

  validaFiltrosConsulta(): boolean {
    return this.solicitudComponent.validaFiltrosRequeridos()
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    this.solicitudComponent.postQuery(resp);

    if (this.csolicitud !== 0) {
      this.editable = false;
    }
    this.tablaAmortizacionComponent.postQuery(resp);
    this.solicitudComponent.mfiltros.cpersona = this.solicitudComponent.registro.cpersona;
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {

    this.lmantenimiento = []; // Encerar Mantenimiento 

    this.solicitudComponent.registro.cmoneda = 'USD';
    this.solicitudComponent.selectRegistro(this.solicitudComponent.registro);
    this.solicitudComponent.actualizar();
    // this.solicitudComponent.formvalidado = true;
    if (!this.validaGrabar()) {
      return;
    }

    super.addMantenimientoPorAlias(this.solicitudComponent.alias, this.solicitudComponent.getMantenimiento(1));
    super.grabar({ multiplecommit: false, baseurl: environment.ZIMA_TRAMITES_API });
  }

  public crearDtoMantenimiento() {
    // No existe para el padre
  }

  validaGrabar() {
    if (this.solicitudComponent.registro.valornominal === undefined || this.solicitudComponent.registro.valornominal <= 0) {
      this.mostrarMensajeError('INGRESE MONTO A INVERTIR');
      return false;
    }
    if (this.solicitudComponent.registro.ctipoproducto === undefined || this.solicitudComponent.registro.ctipoinstrumento === undefined || this.solicitudComponent.registro.cemisor === undefined
      || this.solicitudComponent.registro.isin === undefined || this.solicitudComponent.registro.mdatos.fvencimiento === undefined || this.solicitudComponent.registro.cestadotitulo === undefined || this.solicitudComponent.registro.tasa === undefined) {
      this.mostrarMensajeError('COMPLETE EL FORMULARIO');
      return false;
    }
    if (this.solicitudComponent.registro.coperacionapertura === undefined) {
      this.mostrarMensajeError('INGRESE CUENTA DE APERTURA');
      return false;
    }
    if (this.solicitudComponent.registro.tasa > this.solicitudComponent.tasamaxima) {
      this.mostrarMensajeError('TASA MÁXIMA NO PUEDE SER MAYOR A: ' + this.solicitudComponent.tasamaxima);
      return false;
    }
    if (this.solicitudComponent.registro.coperacionpago === undefined) {
      this.mostrarMensajeError('INGRESE CUENTA DE PAGO');
      return false;
    }

    if (this.datosGeneralesComponent.editable) {
      this.mostrarMensajeError('NO HA REALIZADADO LA VALIDACIÓN DEL FORMULARIO[DATOS GENERAL]');
      return false
    }

    return true;
  }

  public postCommit(resp: any) {
    if (resp.cod === 'OK') {
      // this.iniciosolicitud = true;
      this.datosGeneralesComponent.deshabilitarEdicion();
      this.tablaAmortizacionComponent.postQuery(resp);
    }
    //this.solicitudComponent.postCommit(resp, this.getDtoMantenimiento(this.solicitudComponent.alias));
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
    consultaSucursal.cantidad = 100;
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

    const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
    consultaAgencia.cantidad = 500;
    this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);

    const consultaTipoInversion = super.crearConsulta('TtesTiposInstrumento', 'Y', 't.nombre', { 'activo': 1 }, {});
    consultaTipoInversion.cantidad = 50;
    this.addConsultaCatalogos('TIPOINSTRUMENTO', consultaTipoInversion, this.solicitudComponent.ltipoinversion, super.llenaListaCatalogo, 'pk');

    const consultaEstadoTitulo = super.crearConsulta('TtesEstadoTitulo', 'Y', 't.nombre', { 'activo': 1 }, {});
    consultaEstadoTitulo.cantidad = 50;
    this.addConsultaCatalogos('ESTADOTITULO', consultaEstadoTitulo, this.solicitudComponent.lestadotitulo, super.llenaListaCatalogo, 'pk');

    this.ejecutarConsultaCatalogos();
  }

  public llenarAgencia(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
    this.componentehijo.solicitudComponente.lagenciastotal = pListaResp;
  }

  public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
    componente.lagenciastotal = pListaResp;

    if (componente.lsucursales.length > 1) {
      componente.solicitudComponent.registro.csucursal = 99; // por defecto administracion central
      componente.fijarListaAgencias(componente.solicitudComponent.registro.csucursal, componente);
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
    if (componente === null) {
      this.solicitudComponent.registro.cagencia = this.lagencias[0].value;
    } else {
      componente.solicitudComponent.registro.cagencia = this.lagencias[0].value;
    }


  }

}
