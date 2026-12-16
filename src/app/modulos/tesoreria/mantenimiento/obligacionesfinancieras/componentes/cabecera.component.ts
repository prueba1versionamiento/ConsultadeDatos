import { DatosGeneralesComponent } from './../submodulos/datosgenerales/_datosGenerales.component';
import { SolicitudComponent } from './../submodulos/datosgenerales/_solicitud.component';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ConfirmationService, SelectItem } from 'primeng/api';
import { LovOperacionTesoreriaComponent } from '../../../lov/operacion/componentes/lov.operacionTesoreria.component';
import { SharedModule } from '../../../../../util/shared/shared.module';

@Component({
  selector: 'app-cabecera',
  templateUrl: 'cabecera.html',
  standalone: true,
  imports: [SharedModule, LovOperacionTesoreriaComponent, SolicitudComponent, DatosGeneralesComponent],
})
export class CabeceraComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(DatosGeneralesComponent, { static: true })
  datosGeneralesComponent: DatosGeneralesComponent;

  @ViewChild(SolicitudComponent, { static: true })
  solicitudComponent: SolicitudComponent;

  @ViewChild(LovOperacionTesoreriaComponent, { static: false })
  public lovOperacionTes: LovOperacionTesoreriaComponent;

  constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
    super(router, appService, 'ABSTRACT', 'CREARSOLICITUDTESORERIA', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
    this.lovOperacionTes.busquedaPorCliente = false;
    this.lovOperacionTes.mfiltros = { cestatus: 'VIG' };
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
    return this.solicitudComponent.validaFiltrosConsulta()
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    this.solicitudComponent.postQuery(resp);

    if (resp.cod != 'OK') {
      return;
    }

  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {

    this.lmantenimiento = []; // Encerar Mantenimiento 
    if (this.solicitudComponent.registro.obligacionfinanciera == undefined) {
      this.mostrarMensajeError('MARQUE O DESMARQUE LA OBLIGACION FINANCIERA');
      return;
    }

    if (this.estaVacio(this.mcampos.csolicitud)) {
      this.mostrarMensajeError('CÓDIGO DE SOLICITUD REQUERIDO');
      return;
    }
    this.rqMantenimiento.coperacion = this.mcampos.coperacion;
    this.rqMantenimiento.obligacionfinanciera = this.solicitudComponent.registro.obligacionfinanciera;
    this.rqMantenimiento.csolicitud = this.mcampos.csolicitud;

    this.solicitudComponent.formvalidado = true;

    if (!this.validaGrabar()) {
      return;
    }

    // super.addMantenimientoPorAlias(this.solicitudComponent.alias, this.solicitudComponent.getMantenimiento(1));
    super.grabar({ multiplecommit: false });
  }

  public crearDtoMantenimiento() {
    // No existe para el padre
  }

  validaGrabar() {
    if (this.estaVacio(this.solicitudComponent.registro.pk)) {
      this.mostrarMensajeError('OPERACION DE TESORERIA NO EXISTENTE');
      return false;
    }
    return this.solicitudComponent.validaGrabar();
  }

  public postCommit(resp: any) {
    if (resp.cod === 'OK') {
      this.datosGeneralesComponent.deshabilitarEdicion();
    }
  }


  public manejarDatosLovOperacionPlazo(resp: any) { // manejarDatosLovOperacionTesoreria
    if (resp.cod !== 'OK') {
      return;
    }
    this.mfiltrosigual.pk = resp.OPERACION[0].coperacion;
    this.mcampos.coperacion = resp.OPERACION[0].coperacion;
    this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
    this.mcampos.csolicitud = resp.TTESOPERACION[0].csolicitud;
    this.solicitudComponent.mfiltros.pk = resp.OPERACION[0].coperacion;
    this.consultar();
  }

  fijarLovOperacionSelec(reg: any): void {
    this.limpiarMensajes();
    this.mfiltrosigual.pk = reg.registro.coperacion;
    this.mcampos.coperacion = reg.registro.coperacion;
    this.mcampos.cmoneda = reg.registro.cmoneda;
    this.mcampos.csolicitud = reg.registro.csolicitud
    this.solicitudComponent.mfiltros.pk = reg.registro.coperacion;
    this.consultar();
  }

}
