import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { Component, OnInit, AfterViewInit, ViewChild, Input, DoCheck, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { PipesModule } from '@cima/util/pipes/pipes.module';


@Component({
  selector: 'app-tarjetas',
  templateUrl: '_tarjetas.html',
  standalone: true,
  imports: [SharedModule, PipesModule]
})
export class TarjetasComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formulario', { static: true }) formularioSolicitud: NgForm;

  @Input() nsucursal: string = '';
  @Output() onCrearDetalle: EventEmitter<any> = new EventEmitter();
  @Output() onLimpiarDetalle: EventEmitter<any> = new EventEmitter();

  public totalN: number = 0;

  public todos = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TtcrOperacion', 'TARJETA', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
    this.mcampos.fconfirmarecepcion = this.fechaactual;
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 'pk', this.mfiltros, this.mfiltrosesp);
    consulta.cantidad = 1000;
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
    this.mfiltros.cestatus = 'APR';
    this.mfiltros.fconfirmarecepcion = this.fechaToInteger(this.mcampos.fconfirmarecepcion);
  }

  validaFiltrosConsulta(): boolean {
    if (this.estaVacio(this.mcampos.fconfirmarecepcion)) {
      this.mostrarMensajeError('INGRESE FECHA DE CONSULTA DE RECEPCIÓN');
      return false;
    }
    if (this.estaVacio(this.mfiltros.csucursal)) {
      this.mostrarMensajeError('PRIMERO SELECCIONE EL USUARIO A QUIEN VA A ENTREGAR');
      return false;
    }
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    if (resp.cod == 'OK') {
      this.onLimpiarDetalle.emit();
    }

  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
  }

  validaGrabar() {
    return true
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  enviarRegistro(reg) {
    if (reg.enviasucursal == false || reg.enviasucursal == 0) {
      this.todos = false;
    }
    this.onCrearDetalle.emit(reg);
  }

  seleccionarTodos() {
    if (this.todos == true) {
      this.onLimpiarDetalle.emit();
    }
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        this.lregistros[i].enviasucursal = this.todos;
        this.onCrearDetalle.emit(this.lregistros[i]);
      }
    }
  }

}