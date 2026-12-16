import { OblDatosGeneralesComponent } from '../submodulos/datosgenerales/_obl.datosGenerales.component';
import { OblIngresoObligacionComponent } from '../submodulos/datosgenerales/_obl.ingresoObligacion.component';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ConfirmationService, SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-cabecera',
  templateUrl: 'obl.cabecera.html',
  standalone: true,
  imports: [SharedModule, OblDatosGeneralesComponent, OblIngresoObligacionComponent]
})
export class OblCabeceraComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(OblDatosGeneralesComponent, { static: true })
  datosGeneralesComponent: OblDatosGeneralesComponent;

  @ViewChild(OblIngresoObligacionComponent, { static: true })
  ingresoObligacionComponent: OblIngresoObligacionComponent;

  public lagencias: SelectItem[] = [{ label: '...', value: null }];
  public lagenciastotal: any = [];
  public lsucursales: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
    super(router, appService, 'ABSTRACT', 'CREAROBLIGACIONFINANCIERA', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
    this.consultarCatalogos();
    this.ingresoObligacionComponent.consultarCatalogos();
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
    const consultaSoli = this.ingresoObligacionComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.ingresoObligacionComponent.alias, consultaSoli);
  }

  private fijarFiltrosConsulta() {
    this.ingresoObligacionComponent.fijarFiltrosConsulta();
  }

  validaFiltrosConsulta(): boolean {
    return this.ingresoObligacionComponent.validaFiltrosConsulta()
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    this.ingresoObligacionComponent.postQuery(resp);

    this.ingresoObligacionComponent.mfiltros.cpersona = this.ingresoObligacionComponent.registro.cpersona;
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento

    if (this.grabo) {
      return this.mostrarMensajeError("TRANSACCIÓN YA APLICADA");
    }

    this.ingresoObligacionComponent.registro.fapertura = this.fechaToInteger(this.ingresoObligacionComponent.registro.mdatos.fapertura);

    super.addMantenimientoPorAlias(this.ingresoObligacionComponent.alias, this.ingresoObligacionComponent.getMantenimiento(1));
    super.grabar({ multiplecommit: false });
  }

  public crearDtoMantenimiento() {
    // No existe para el padre
  }

  validaGrabar() {
    return this.ingresoObligacionComponent.validaGrabar();
  }

  public postCommit(resp: any) {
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

  public llenarAgencia(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
    this.componentehijo.solicitudComponente.lagenciastotal = pListaResp;
  }

  public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
    componente.lagenciastotal = pListaResp;

    if (componente.lsucursales.length > 1) {
      componente.ingresoObligacionComponent.registro.csucursal = 99; // por defecto administracion central
      componente.fijarListaAgencias(componente.ingresoObligacionComponent.registro.csucursal, componente);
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
      this.ingresoObligacionComponent.registro.cagencia = this.lagencias[0].value;
    } else {
      componente.ingresoObligacionComponent.registro.cagencia = this.lagencias[0].value;
    }


  }

}
