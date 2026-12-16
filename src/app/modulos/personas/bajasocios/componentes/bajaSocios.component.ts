import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../../personas/lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-baja-socios',
  templateUrl: 'bajaSocios.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent]
})
export class BajaSociosComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;

  public lsociosbaja = [];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TperPersonaDetalle', 'BAJASOCIOS', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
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

  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();

    const fbaja = this.fechaToString(this.mcampos.fbaja);

    const lcpersona = [];
    for (const i in this.lsociosbaja) {
      if (this.lsociosbaja.hasOwnProperty(i)) {
        const item = this.lsociosbaja[i];
        lcpersona.push(item.cpersona);
      }
    }
    this.rqMantenimiento.lcpersona = lcpersona;
    this.rqMantenimiento.fbaja = fbaja;
    this.rqMantenimiento.numeroactabaja = this.mcampos.numeroactabaja;

    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  validaGrabar() {
    if (this.estaVacio(this.mcampos.fbaja)) {
      this.mostrarMensajeError('FECHA DE BAJA REQUERIDO');
      return;
    }
    if (this.estaVacio(this.mcampos.numeroactabaja)) {
      this.mostrarMensajeError('NUM ACTA DE BAJA REQUERIDO');
      return;
    }
    return super.validaGrabar();
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }

  /**Muestra lov de personas */
  mostrarLovPersonas(): void {
    this.lovPersonas.mfiltrosesp.csocio = 'is not null';
    this.lovPersonas.mfiltrosesp.fsalida = 'is null';

    this.lovPersonas.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovPersonasSelec(reg: any): void {
    if (reg.registro !== undefined) {
      const lregistrosaux = [...this.lsociosbaja];
      lregistrosaux.push(reg.registro);
      this.lsociosbaja = lregistrosaux;
    }
  }

}
