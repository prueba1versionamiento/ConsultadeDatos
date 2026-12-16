import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-tarjeta-adicional',
  templateUrl: '_tarjetaadicionales.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent]
})
export class TarjetaAdicionalComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('ngForm', { static: true }) ngForm: NgForm;

  @ViewChild(LovPersonasComponent, { static: true })
  private lovPersonas: LovPersonasComponent;

  public ltipovinculacion: any[] = [];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TtcrSolicitudAdicionales', 'TTCRSOLICITUDADICIONALES', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    this.mcampos.npersona = null;
    this.mcampos.cpersona = null;
    super.crearNuevo();
    this.registro.pk = { csolicitud: this.mcampos.csolicitud, cpersona: null };
    this.registro.ctipovinculacion = null;
  }

  actualizar() {
    super.actualizar();
  }

  eliminar() {
    super.eliminar();
  }

  cancelar() {
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
    this.mcampos.npersona = registro.mdatos.npersona;
    this.mcampos.cpersona = registro.pk.cpersona;
  }

  // Inicia CONSULTA *********************

  consultar() {
    // La consulta se hace desde el componente padre.
  }

  public crearDtoConsulta(): Consulta {
    const consulta = super.crearConsulta(this.entityBean, 'Y', 'nombretarjeta', this.mfiltros, this.mfiltrosesp);
    consulta.cantidad = 50;
    consulta.addSubquery('TperTipoVinculacion', 'nombre', 'nvinculacion', 'i.pk=t.ctipovinculacion')
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona=t.pk.cpersona')
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  habilitarEdicion() {
    if (!this.validaFiltrosRequeridos()) {
      return false;
    }
    return super.habilitarEdicion();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  /** para mostrar lov de personas */
  mostrarLovPersonas(): void {
    this.lovPersonas.showDialog();
  }

  /** Retorno de lov de persona */
  fijarLovPersonasSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.npersona = reg.registro.nombre;
      this.mcampos.cpersona = reg.registro.cpersona;
      this.mcampos.identificacion = reg.registro.identificacion;
      this.mfiltrosigual.identificacion = this.mcampos.identificacion;
      this.registro.pk.cpersona = reg.registro.cpersona;
      this.consultar();
    }
  }

}
