import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { BpmFlujosCamposComponent } from './_bpmFlujosCampos.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-bpm-flujos',
  templateUrl: '_bpmFlujos.html',
  standalone: true,
  imports: [SharedModule, BpmFlujosCamposComponent]
})
export class BpmFlujosComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(BpmFlujosCamposComponent, { static: false })
  bpmFlujosCampos: BpmFlujosCamposComponent;

  nombreArchivoBpmn: string | null = null;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TbpmDefinicionFlujo', 'FLUJOS', false);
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
    this.bpmFlujosCampos.mcampos.cproceso = registro.pk.cproceso;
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

  public descargarFlujo(reg: any) {
    if (this.estaVacio(reg.contenido)) {
      this.mostrarMensajeError('ARCHIVO BPMN2 VACIO');
      return;
    }
    this.descargarBytes(reg.contenido, 'bpmn2', 'proceso_' + reg.pk.cbaseconocimiento + '_' + reg.pk.cproceso);
  }

  public descargarImagen(reg: any) {
    if (this.estaVacio(reg.imagen)) {
      this.mostrarMensajeError('ARCHIVO IMAGEN VACIO');
      return;
    }
    this.descargarBytes(reg.imagen, 'png', 'imagen');
  }

  onSelectArchivoBpm(event) {
    const file = event.files[0];
    this.registro.extension = file.name.substr(file.name.lastIndexOf('.') + 1);
    const fReader = new FileReader();
    fReader.addEventListener('loadend', this.actualizaArchivoBpm);
    fReader.readAsDataURL(file);
  }
  actualizaArchivoBpm = (event) => {
    this.registro.contenido = event.srcElement.result.split('base64,')[1];
  }

  onSelectArchivoImagen(event) {
    const file = event.files[0];
    this.nombreArchivoBpmn = file.name;
    const fReader = new FileReader();
    fReader.addEventListener('loadend', this.actualizaArchivoImagen);
    fReader.readAsDataURL(file);
  }
  actualizaArchivoImagen = (event) => {
    this.registro.imagen = event.srcElement.result.split('base64,')[1];
  }

}
