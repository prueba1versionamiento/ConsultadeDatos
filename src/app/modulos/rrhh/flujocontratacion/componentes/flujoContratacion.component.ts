import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { BpmDatosComponent } from '../../../bpm/util/bpmdatos/componentes/bpmDatos.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-flujo-contratacion',
  templateUrl: 'flujoContratacion.html',
  standalone: true,
  imports: [SharedModule, BpmDatosComponent]
})
export class FlujoContratacionComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(BpmDatosComponent, { static: false })
  bpmDatosComponent: BpmDatosComponent;

  constructor(router: Router, appService: AppService, public route: ActivatedRoute) {
    super(router, appService, 'TrhuContratacion', 'TRHUCONTRATACION', true, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    // Primero asignar componentes antes de iniciar
    this.componentebpm = this.bpmDatosComponent;
    // Cuando es pantalla de tarea BPM -> route, bpmDatosComponent
    super.init(this.formFiltros, this.route);
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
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
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'N', 't.pk', this.mfiltros, this.mfiltrosesp);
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
    this.rqMantenimiento.mdatos.npersona = this.registro.nombre + this.registro.apellido;

    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }
}
