import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { environment } from 'src/environments/environment';

import { LovSaldoComponent } from '../../../../../../monetario/lov/saldo/componentes/lov.saldo.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-desgravaen-detalle',
  templateUrl: '_desgravamenDetalle.html',
  standalone: true,
  imports: [SharedModule, LovSaldoComponent],
})
export class DesgravamenDetalleComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild(LovSaldoComponent, { static: false })
  private lovsaldo: LovSaldoComponent;

  public aseguradora = undefined;
  public tipoSeguro = undefined;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcarSegDesgraImpuesto', 'DESGRAVAMENDETALLE', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
    this.llamarnuevo = false;
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    if (!this.validaFiltrosRequeridos()) {
      return;
    }

    if (this.aseguradora === undefined) {
      this.mostrarMensajeError('ASEGURADORA REQUERIDA');
      return;
    }
    super.crearNuevo();
    this.registro.pk.cmodulo = this.mfiltros.pk_cmodulo;
    this.registro.pk.cproducto = this.mfiltros.pk_cproducto;
    this.registro.pk.ctipoproducto = this.mfiltros.pk_ctipoproducto;
    this.registro.pk.caseguradora = this.aseguradora;
    this.registro.pk.ctiposeguro = this.tipoSeguro;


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
    if (!this.validaFiltrosRequeridos()) {
      return;
    }
    this.crearDtoConsulta();
    super.consultar();
  }

  public consultarAnterior() {
    if (!this.validaFiltrosRequeridos()) {
      return;
    }
    super.consultarAnterior();
  }

  public consultarSiguiente() {
    if (!this.validaFiltrosRequeridos()) {
      return;
    }
    super.consultarSiguiente();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.csaldo', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TmonSaldo', 'nombre', 'nombre', 'i.pk = t.pk.csaldo');
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
    this.mfiltros.pk_cmodulo = 7;
    this.mfiltros.pk_caseguradora = this.aseguradora;
    this.mfiltros.pk_ctiposeguro = this.tipoSeguro;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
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

  /**Muestra lov de saldo */
  mostrarlovsaldo(): void {
    this.lovsaldo.showDialog();
  }


  /**Retorno de lov de saldo. */
  fijarLovSaldoSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.mdatos.nombre = reg.registro.nombre;
      this.registro.pk.csaldo = reg.registro.pk;

    }
  }

}
