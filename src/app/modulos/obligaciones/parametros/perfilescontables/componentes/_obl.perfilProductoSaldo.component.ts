import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovSaldoComponent } from '@cima/modulos/monetario/lov/saldo/componentes/lov.saldo.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-perfil-producto-saldo',
  templateUrl: '_obl.perfilProductoSaldo.html',
  standalone: true,
  imports: [SharedModule, LovSaldoComponent]
})
export class PerfilProductoSaldoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovSaldoComponent, { static: false })
  private lovsaldo: LovSaldoComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ToblPerfilProductoSaldo', 'TOBLPERFILPRODUCTOSALDO', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    if (this.estaVacio(this.mfiltros.pk_cproducto)) {
      this.mostrarMensajeError('PRODUCTO REQUERIDO');
      return;
    }
    if (this.estaVacio(this.mfiltros.pk_ctipoproducto)) {
      this.mostrarMensajeError('TIPO DE PRODUCTO REQUERIDO');
      return;
    }
    super.crearNuevo();
    this.registro.pk.cmodulo = this.mfiltros.pk_cmodulo;
    this.registro.pk.cproducto = this.mfiltros.pk_cproducto;
    this.registro.pk.ctipoproducto = this.mfiltros.pk_ctipoproducto;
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

  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.csaldo', this.mfiltros, this.mfiltrosesp);
    consulta.cantidad = 500;
    consulta.addSubquery('TmonSaldo', 'nombre', 'nsaldo', 'i.pk = t.pk.csaldo');
    consulta.addSubquery('TmonSaldo', 'codigocontable', 'ccontableperfil', 'i.pk = t.pk.csaldo');
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    if (this.estaVacio(this.mfiltros.pk_cproducto)) {
      this.mostrarMensajeError('PRODUCTO REQUERIDO');
      return false;
    }
    if (this.estaVacio(this.mfiltros.pk_ctipoproducto)) {
      this.mostrarMensajeError('TIPO DE PRODUCTO REQUERIDO');
      return false;
    }
    return super.validaFiltrosRequeridos();
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }

  grabar(): void {

  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }

  mostrarlovsaldo(): void {
    this.lovsaldo.mfiltros.cmodulo = 42;

    if (!this.lovsaldo.consulto) {
      this.lovsaldo.consultar();
    }
    this.lovsaldo.showDialog();
  }

  fijarLovSaldoSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.mdatos.nsaldo = reg.registro.nombre;
      this.registro.pk.csaldo = reg.registro.pk;
      this.registro.mdatos.ccontableperfil = reg.registro.codigocontable;
    }
  }
}
