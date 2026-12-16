import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-bpm-detalle-flujo',
  templateUrl: '_bpmDetalleFlujo.html',
  standalone: true,
  imports: [SharedModule]
})
export class BpmDetalleFlujoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TbpmDefinicionFlujo', 'FLUJOS', true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    // NO APLICA, SOLO CONSULTA
  }

  actualizar() {
    // NO APLICA, SOLO CONSULTA
  }

  eliminar() {
    // NO APLICA, SOLO CONSULTA
  }

  cancelar() {
    // NO APLICA, SOLO CONSULTA
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.nombre', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TbpmBaseConocimiento', 'nombre', 'nbaseconocimiento', 'i.pk=t.pk.cbaseconocimiento');
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    // NO APLICA, SOLO CONSULTA
  }

  public postCommit(resp: any) {
    // NO APLICA, SOLO CONSULTA
  }

}
