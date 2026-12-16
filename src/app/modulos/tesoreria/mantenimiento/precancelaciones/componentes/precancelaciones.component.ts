import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovOperacionTesoreriaComponent } from '../../../lov/operacion/componentes/lov.operacionTesoreria.component';
import { SharedModule } from '../../../../../util/shared/shared.module';

@Component({
  selector: 'app-precancelaciones',
  templateUrl: 'precancelaciones.html',
  standalone: true,
  imports: [SharedModule, LovOperacionTesoreriaComponent],
})
export class PrecancelacionesComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovOperacionTesoreriaComponent, { static: false })
  public lovOperacionTes: LovOperacionTesoreriaComponent;


  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'PRECANCELACIONTASA', false);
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
  }

  public crearDtoConsulta() {
  }

  private fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return true
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    if (resp.cod != 'OK') {
      return;
    }
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    if (this.estaVacio(this.mcampos.observacion)) {
      return this.mostrarMensajeError("COMPLETAR LA OBSERVACIÓN DE PRECANCELACIÓN")
    }

    this.lmantenimiento = []; // Encerar Mantenimiento 
    this.rqMantenimiento.coperacion = this.mcampos.coperacion;
    this.rqMantenimiento.observacion = this.mcampos.observacion;

    super.grabar({ multiplecommit: false });
  }

  public crearDtoMantenimiento() {
    // No existe para el padre
  }

  validaGrabar() {
    return true;
  }

  public postCommit(resp: any) {
    if (resp.cod === 'OK') {
    }
  }


  public manejarDatosLovOperacionPlazo(resp: any) {
    if (resp.cod !== 'OK') {
      return;
    }
    this.mcampos.coperacion = resp.OPERACION[0].coperacion;
    this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
    this.mcampos.csolicitud = resp.TTESOPERACION[0].csolicitud;
    // this.consultar();
  }

  fijarLovOperacionSelec(reg: any): void {
    this.limpiarMensajes();
    this.mcampos.coperacion = reg.registro.coperacion;
    this.mcampos.cmoneda = reg.registro.cmoneda;
    this.mcampos.csolicitud = reg.registro.csolicitud;
    // this.consultar();
  }

}
