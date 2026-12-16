import { Component, OnInit, AfterViewInit, ViewChild, EventEmitter, Output, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';

import { LovModuloTareasComponent } from '../../../../../lov/modulotareas/componentes/lov.moduloTareas.component';
import { SharedModule } from '@cima/util/shared/shared.module';
@Component({
  selector: 'app-tareas-modulo-lote',
  templateUrl: '_tareasModuloLote.html',
  standalone: true,
  imports: [SharedModule, LovModuloTareasComponent],
})
export class TareasModuloLoteComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovModuloTareasComponent, { static: false })
  lovModTareaComponent: LovModuloTareasComponent;

  constructor(router: Router, appService: AppService) {// ya estan definidos los alias
    super(router, appService, 'TloteModuloTareas', 'MODULOTAREAS', false, true); // true cuendo es pk compuesto
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
  }

  crearNuevo() {// primero crea un registro
    super.crearNuevo();
    this.registro.activo = 1;
    this.registro.pk.clote = this.mfiltros.pk_clote;
    this.registro.optlock = 0;
  }

  actualizar() { // Cuando doy confirmar se ejecuta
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 'ordenmod, t.orden', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TloteModulo', 'orden', 'ordenmod', 'i.pk.cmodulo = t.pk.cmodulo and i.pk.clote = t.pk.clote');
    consulta.addSubquery('TloteTareas', 'nombre', 'ntarea', 'i.pk.cmodulo = t.pk.cmodulo and i.pk.ctarea = t.pk.ctarea');
    consulta.addSubquery('TgenModulo', 'nombre', 'nmodulo', 'i.pk = t.pk.cmodulo');
    consulta.cantidad = 50;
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
    // this.fijarActivo();
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
  }

  public crearDtoMantenimiento() {
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  public preCambioPrevio(codigo) {
    if (codigo === 'L') {
      this.registro.tprevalerrtareapreviamodulo = false;
    } else if (codigo === 'M') {
      this.registro.tprevalerrtareaprevialote = false;
    }
  }

  public finCambioPrevio(codigo) {
    if (codigo === 'L') {
      this.registro.tfinvalerrtareapreviamodulo = false;
      this.registro.tfinvalerrtareaprevia = false;
    } else if (codigo === 'M') {
      this.registro.tfinvalerrtareaprevialote = false;
      this.registro.tfinvalerrtareaprevia = false;
    } else if (codigo === 'T') {
      this.registro.tfinvalerrtareaprevialote = false;
      this.registro.tfinvalerrtareapreviamodulo = false;
    }
  }

  public finCambioRegistros(codigo) {
    if (codigo === 'L') {
      this.registro.tfinvalerrtarearegistrosmodulo = false;
      this.registro.tfinvalerrtarearegistros = false;
    } else if (codigo === 'M') {
      this.registro.tfinvalerrtarearegistroslote = false;
      this.registro.tfinvalerrtarearegistros = false;
    } else if (codigo === 'T') {
      this.registro.tfinvalerrtarearegistroslote = false;
      this.registro.tfinvalerrtarearegistrosmodulo = false;
    }
  }

  public finCambioFin(codigo) {
    if (codigo === 'L') {
      this.registro.tfinvalerrtareafinmodulo = false;
    } else if (codigo === 'M') {
      this.registro.tfinvalerrtareafinlote = false;
    }
  }

  /**Muestra lov de transacciones */
  mostrarLovTareas(): void {
    this.lovModTareaComponent.showDialog();
  }
  /**Retorno de lov de transacciones. */
  fijarLovTareasSelect(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.mdatos.nmodulo = reg.registro.mdatos.nmodulo;
      this.registro.mdatos.ntarea = reg.registro.nombre;
      this.registro.pk.cmodulo = reg.registro.pk.cmodulo;
      this.registro.pk.ctarea = reg.registro.pk.ctarea;
    }
  }
}

