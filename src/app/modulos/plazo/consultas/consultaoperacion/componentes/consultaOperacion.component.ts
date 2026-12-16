import { FirmantesComponent } from './../tab/firmantes/componentes/_firmantes.component';
import { PersonasRelacionadasComponent } from './../tab/personasrelacionadas/componentes/_PersonasRelacionadas.component';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';

import { DatosGeneralesComponent } from '../tab/datosgenerales/componentes/_datosGenerales.component';
import { SolicitudComponent } from '../tab/datosgenerales/componentes/_solicitud.component';
import { TablaAmortizacionComponent } from '../tab/tablaamortizacion/componentes/_tablaAmortizacion.component';
import { FormaPagoComponent } from '../tab/formapago/componentes/_formaPago.component';
import { LovOperPlazoComponent } from '@cima/modulos/plazo/lov/oper/componentes/lov.operPlazo.component';
import { OperacionUnificadaComponent } from '../tab/operacionunificados/componentes/_operacionunificada.component';
import { OperacionRenovadaComponent } from '../tab/operacionrenovada/componentes/_operacionrenovada.component';
import { SharedModule } from '../../../../../util/shared/shared.module';
import { JasperModule } from '../../../../../util/componentes/jasper/jasper.module';



@Component({
  selector: 'app-consulta-operacion',
  templateUrl: 'consultaOperacion.html',
  standalone: true,
  imports: [SharedModule, LovOperPlazoComponent, JasperModule, OperacionRenovadaComponent, OperacionUnificadaComponent,
    PersonasRelacionadasComponent, TablaAmortizacionComponent, FormaPagoComponent, FirmantesComponent, SolicitudComponent, DatosGeneralesComponent],
})
export class ConsultaOperacionComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovOperPlazoComponent, { static: false })
  private lovOperacion: LovOperPlazoComponent;

  @ViewChild(DatosGeneralesComponent, { static: true })
  datosGeneralesComponent: DatosGeneralesComponent;

  @ViewChild(SolicitudComponent, { static: true })
  solicitudComponent: SolicitudComponent;

  @ViewChild(TablaAmortizacionComponent, { static: false })
  tablaAmortizacionComponent: TablaAmortizacionComponent;

  @ViewChild(OperacionUnificadaComponent, { static: true })
  operacionunificada: OperacionUnificadaComponent;

  @ViewChild(FormaPagoComponent, { static: true })
  formaPagoComponent: FormaPagoComponent;

  @ViewChild(PersonasRelacionadasComponent, { static: true })
  personasRelacionadasComponent: FormaPagoComponent;

  @ViewChild(FirmantesComponent, { static: true })
  firmantesComponent: FormaPagoComponent;

  @ViewChild(OperacionRenovadaComponent, { static: true })
  operacioRenovadaComponent: OperacionRenovadaComponent;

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
    this.operacioRenovadaComponent.consultar();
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
    this.firmantesComponent.fijarFiltrosConsulta();

    this.operacioRenovadaComponent.mfiltrosigual.pk_csolicitud = this.mcampos.csolicitud;
    this.operacioRenovadaComponent.fijarFiltrosConsulta();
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
