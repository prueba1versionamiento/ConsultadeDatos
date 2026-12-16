import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-rol-tran-item',
  template: '',
  standalone: true,
  imports: [SharedModule]
})
export class RolTransaccionItemComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public regactualmenu = null;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TsegRolPermisoItem', 'ROLTRANITEM', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.llamarnuevo = false;
  }

  crearNuevo() {
    if (this.estaVacio(this.mfiltrosigual.pk_crol)) {
      this.mostrarMensajeError('ROL REQUERIDO');
      return;
    }
    super.crearNuevo();
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.registro.pk.crol = this.mfiltrosigual.pk_crol;
    this.registro.pk.cmodulo = this.mcampos.cmodulo;
    this.registro.pk.ctransaccion = this.mcampos.ctransaccion;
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.addSubquery('TgenTransaccionItem', 'nombre', 'nitem', 'i.pk.citem = t.pk.citem and i.pk.ctransaccion = t.pk.ctransaccion and i.pk.cmodulo = t.pk.cmodulo');
    consulta.cantidad = 10000;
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
    if (resp.cod === 'OK') {
      for (let i = 0; i < this.lregistros.length; i++) {
        const reg = this.lregistros[i];
        reg.mdatos.ultimoactivo = reg.activo;
      }
    }
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  obtnerLista() {
    const lactual = [];
    if (!this.estaVacio(this.regactualmenu)) {
      for (let i = 0; i < this.lregistros.length; i++) {
        const reg = this.lregistros[i];
        if (
          reg.pk.copcion === this.regactualmenu.pk.copcion &&
          reg.pk.cmodulo === this.regactualmenu.cmodulo &&
          reg.pk.ctransaccion === this.regactualmenu.ctransaccion) {
          lactual.push(reg);
        }
      }
    }
    return lactual;
  }
}
