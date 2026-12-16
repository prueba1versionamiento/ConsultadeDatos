import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-divisa',
  templateUrl: 'divisa.html',
  standalone: true,
  imports: [SharedModule]
})
export class DivisaComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TgenDivisa', 'DIVISA', false, false);
    this.componentehijo = this;

  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultar();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.fregistro = new Date();
    this.registro.cusuarioregistro = this.appService.dtoServicios.mradicacion.cusuario;
    this.registro.activo = true;
    this.registro.observacion = "";
  }

  actualizar() {
    // this.registro.finicio = Number.isInteger(this.registro.finicio) ? this.registro.finicio : this.fechaToInteger(this.registro.finicio);
    //this.registro.ffin = Number.isInteger(this.registro.ffin) ? this.registro.ffin : this.fechaToInteger(this.registro.ffin);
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.finicio desc', this.mfiltros, this.mfiltrosesp);
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    if (resp.DIVISA != undefined) {
      resp.DIVISA.forEach(divisa => {
        divisa.finicio = this.integerToDate(divisa.finicio);
        divisa.ffin = this.integerToDate(divisa.ffin);
      });
    }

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
    mantenimiento.ins.forEach(divisa => {
      divisa.finicio = this.formatoFechaISOToInteger(divisa.finicio);
      divisa.ffin = this.formatoFechaISOToInteger(divisa.ffin);
    });
    mantenimiento.upd.forEach(divisa => {
      divisa.finicio = this.formatoFechaISOToInteger(divisa.finicio);
      divisa.ffin = this.formatoFechaISOToInteger(divisa.ffin);
    });
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }

  public validarRegistro(reg: any): boolean {

    let finicio = this.fechaToInteger(reg.finicio);
    let ffin = this.fechaToInteger(reg.ffin);
    let fechacontable = parseInt(this.appService.dtoServicios.mradicacion.fcontable);
    if (fechacontable >= finicio && fechacontable <= ffin) {
      return true;
    } else {
      return false;
    }

  }
}
