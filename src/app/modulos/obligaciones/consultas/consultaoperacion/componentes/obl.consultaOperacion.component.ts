import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';

import { DatosGeneralesComponent } from '../tab/datosgenerales/componentes/_datosGenerales.component';
import { SolicitudComponent } from '../tab/datosgenerales/componentes/_solicitud.component';
import { TablaAmortizacionComponent } from '../tab/tablaamortizacion/componentes/_tablaAmortizacion.component';
import { LovOperacionObligacionesComponent } from '@cima/modulos/obligaciones/lov/operacion/componentes/lov.operacionObligacion.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-consulta-operacion',
  templateUrl: 'obl.consultaOperacion.html',
  standalone: true,
  imports: [SharedModule, LovOperacionObligacionesComponent, DatosGeneralesComponent, SolicitudComponent, TablaAmortizacionComponent],
})
export class OblConsultaOperacionComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovOperacionObligacionesComponent, { static: false })
  private lovOperacion: LovOperacionObligacionesComponent;

  @ViewChild(DatosGeneralesComponent, { static: true })
  datosGeneralesComponent: DatosGeneralesComponent;

  @ViewChild(SolicitudComponent, { static: true })
  solicitudComponent: SolicitudComponent;

  @ViewChild(TablaAmortizacionComponent, { static: false })
  tablaAmortizacionComponent: TablaAmortizacionComponent;

  esConsolidadaDpf: boolean = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'CONSULTAOPERACION', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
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

    this.solicitudComponent.consultar();
    this.tablaAmortizacionComponent.consultar();
    super.consultar();

  }

  public crearDtoConsulta() {
    this.fijarFiltrosConsulta();
    // Consulta datos.
  }

  private fijarFiltrosConsulta() {
    this.solicitudComponent.mfiltros.coperacion = this.mcampos.coperacion;
    this.solicitudComponent.fijarFiltrosConsulta();

    this.tablaAmortizacionComponent.mfiltros.coperacion = this.mcampos.coperacion;
    this.tablaAmortizacionComponent.fijarFiltrosConsulta();

  }

  validaFiltrosConsulta(): boolean {
    return this.solicitudComponent.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    if (resp.cod === 'OK') {
      this.solicitudComponent.mfiltros.cpersona = this.solicitudComponent.registro.cpersona;
    }
  }

  // Inicia MANTENIMIENTO *********************
  grabar(): void {

  }

  public crearDtoMantenimiento() {
    // No existe para el padre
  }

  validaGrabar() {
    return this.solicitudComponent.validaGrabar();
  }

  public postCommit(resp: any) {
    this.mcampos.csolicitud = resp.csolicitud;
    this.solicitudComponent.postCommit(resp, this.getDtoMantenimiento(this.solicitudComponent.alias));
  }

  /**
   * La consulta se ejecuta en lov de operaciones de obligaciones financieras.
   * y devuelve en este metodo
   */
  public manejarDatosLovOperacionPlazo(resp: any) {
    if (resp.cod !== 'OK') {
      return;
    }
    this.mcampos.coperacion = resp.OPERACION[0].coperacion;
    this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;

    this.tablaAmortizacionComponent.mcampos.coperacion = resp.OPERACION[0].coperacion;
    this.consultar();
  }

  /**Retorno de lov de operacion. */
  fijarLovOperacionObligacionSelec(reg: any): void {

    this.limpiarMensajes();
    this.mcampos.coperacion = reg.registro.coperacion;
    this.mcampos.cmoneda = reg.registro.cmoneda;

    this.tablaAmortizacionComponent.mcampos.coperacion = reg.registro.coperacion;
    this.consultar();
  }
}
