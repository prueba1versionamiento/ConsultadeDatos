import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-bpm-reglas',
  templateUrl: '_bpmReglas.html',
  standalone: true,
  imports: [SharedModule]
})
export class BpmReglasComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TbpmDefinicionRegla', 'REGLAS', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    if (this.estaVacio(this.mfiltros.pk_cbaseconocimiento)) {
      this.mostrarMensajeError('BASE DE CONOCIMIENTO REQUERIDO');
      return;
    }
    super.crearNuevo();
    this.registro.optlock = 0;
    this.registro.tipo = 'T';
    this.registro.pk.cbaseconocimiento = this.mfiltros.pk_cbaseconocimiento;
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
  public ejecutarCons(event) {
    this.consultar();
  }
  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.nombre', this.mfiltros, this.mfiltrosesp);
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
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }

  public descargarRegla(reg: any) {
    if (this.estaVacio(reg.contenido)) {
      this.mostrarMensajeError('ARCHIVO REGLA VACIO');
      return;
    }
    this.descargarBytes(reg.contenido, reg.extension, 'regla_' + reg.pk.cbaseconocimiento + '_' + reg.pk.cregla);
  }

  onSelectArchivoRegla(event) {
    const file = event.files[0];
    this.nombreArchivoGeneral = file.name;
    this.registro.extension = file.name.substr(file.name.lastIndexOf('.') + 1);
    const fReader = new FileReader();
    fReader.addEventListener('loadend', this.actualizaArchivoRegla);
    fReader.readAsDataURL(file);
  }
  actualizaArchivoRegla = (event) => {
    this.registro.contenido = event.srcElement.result.split('base64,')[1];
  }

}
