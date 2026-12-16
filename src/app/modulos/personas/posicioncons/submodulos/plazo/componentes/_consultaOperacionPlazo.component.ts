import { FirmantesPlazoComponent } from '../../plazo/tabplazo/firmantesplazo/componentes/_firmantesPlazo.component';
import { PersonasRelacionadasPlazoComponent } from '../../plazo/tabplazo/personasrelacionadasplazo/componentes/_PersonasRelacionadasPlazo.component';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';

import { DatosGeneralesPlazoComponent } from '../../plazo/tabplazo/datosgeneralesplazo/componentes/_datosGeneralesPlazo.component';
import { SolicitudPlazoComponent } from '../../plazo/tabplazo/datosgeneralesplazo/componentes/_solicitudPlazo.component';
import { TablaAmortizacionPlazoComponent } from '../../plazo/tabplazo/tablaamortizacionplazo/componentes/_tablaAmortizacionPlazo.component';
import { FormaPagoPlazoComponent } from '../../plazo/tabplazo/formapagoplazo/componentes/_formaPagoPlazo.component';
import { LovOperPlazoComponent } from '@cima/modulos/plazo/lov/oper/componentes/lov.operPlazo.component';
import { OperacionUnificadaPlazoComponent } from '../../plazo/tabplazo/operacionunificadosplazo/componentes/_operacionunificadaPlazo.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'consulta-operacion-plazo',
  templateUrl: '_consultaOperacionPlazo.html',
  standalone: true,
  imports: [SharedModule, DatosGeneralesPlazoComponent, SolicitudPlazoComponent, TablaAmortizacionPlazoComponent, FormaPagoPlazoComponent, PersonasRelacionadasPlazoComponent, FirmantesPlazoComponent, OperacionUnificadaPlazoComponent],
})
export class ConsultaOperacionPlazoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovOperPlazoComponent, { static: false })
  private lovOperacion: LovOperPlazoComponent;

  @ViewChild(DatosGeneralesPlazoComponent, { static: true })
  datosGeneralesComponent: DatosGeneralesPlazoComponent;

  @ViewChild(SolicitudPlazoComponent, { static: true })
  solicitudComponent: SolicitudPlazoComponent;

  @ViewChild(TablaAmortizacionPlazoComponent, { static: false })
  tablaAmortizacionComponent: TablaAmortizacionPlazoComponent;

  @ViewChild(OperacionUnificadaPlazoComponent, { static: true })
  operacionunificada: OperacionUnificadaPlazoComponent;

  @ViewChild(FormaPagoPlazoComponent, { static: true })
  formaPagoComponent: FormaPagoPlazoComponent;

  @ViewChild(PersonasRelacionadasPlazoComponent, { static: true })
  personasRelacionadasComponent: FormaPagoPlazoComponent;

  @ViewChild(FirmantesPlazoComponent, { static: true })
  firmantesComponent: FormaPagoPlazoComponent;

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
    this.formaPagoComponent.consultar();
    this.operacionunificada.lregistros = [];
    if (this.mcampos.csolicitud != null) {
      this.operacionunificada.consultar();
    }
    this.personasRelacionadasComponent.consultar();
    this.firmantesComponent.consultar();
    this.crearDtoEspecies();
    super.consultar();

  }

  crearDtoEspecies() {
    const mfiltrosespa = {
      "j.pk =": "t.coperacion",
      "j.pk = ": "'" + this.mcampos.coperacion + "'",
      "t.vigente =": true,
      "t.ctipoespecie = ": "'DPFCERT'"
    };
    const especieControl = super.crearConsulta('TplaOperacion j ,  TgenEspecieControl ', 'N', 't.pk', null, mfiltrosespa);
    this.addConsulta(especieControl);
    this.addConsultaPorAlias("ESPECIECONTROL", especieControl);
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

    this.formaPagoComponent.mfiltrosigual.pk_coperacion = this.mcampos.coperacion;
    this.formaPagoComponent.fijarFiltrosConsulta();

    this.operacionunificada.mcampos.csolicitud = this.mcampos.csolicitud;

    this.personasRelacionadasComponent.mfiltrosigual.pk_coperacion = this.mcampos.coperacion;
    this.personasRelacionadasComponent.fijarFiltrosConsulta();

    this.firmantesComponent.mfiltrosigual.pk_coperacion = this.mcampos.coperacion;
    this.personasRelacionadasComponent.fijarFiltrosConsulta();
  }

  validaFiltrosConsulta(): boolean {
    return this.solicitudComponent.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    if (resp.cod === 'OK') {
      this.solicitudComponent.mfiltros.cpersona = this.solicitudComponent.registro.cpersona;
      if (resp.ESPECIECONTROL != undefined) {
        this.datosGeneralesComponent.numeroEspecie = resp.ESPECIECONTROL.numespecie;
      }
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
   * La consulta se ejecuta en lov de operaciones vista.
   */
  public manejarDatosLovOperacionPlazo(resp: any) {
    if (resp.cod !== 'OK') {
      return;
    }
    this.mcampos.coperacion = resp.OPERACION[0].coperacion;
    this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
    this.mcampos.csolicitud = resp.TPLAOPERACION[0].csolicitud
    this.consultar();
  }

  /**Muestra lov de operaciones de cartera. */
  mostrarLovOperacionPlazo(): void {
    this.lovOperacion.showDialogPersona();
  }

  /**Retorno de lov de operacion. */
  fijarLovOperacionPlazoSelec(reg: any): void {

    this.limpiarMensajes();
    this.mcampos.coperacion = reg.registro.coperacion;
    this.mcampos.cmoneda = reg.registro.cmoneda;
    this.mcampos.csolicitud = reg.registro.csolicitud
    this.consultar();
  }
}
