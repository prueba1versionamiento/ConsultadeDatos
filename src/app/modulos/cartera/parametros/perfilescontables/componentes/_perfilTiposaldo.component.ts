import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovSaldoComponent } from '@cima/modulos/monetario/lov/saldo/componentes/lov.saldo.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-perfil-tiposaldo',
  templateUrl: '_perfilTipoSaldo.html',
  standalone: true,
  imports: [SharedModule, LovSaldoComponent]
})
export class PerfilTipoSaldoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovSaldoComponent, { static: false })
  private lovsaldo: LovSaldoComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcarPerfilTipoCreCsaldo', 'TCARPERFILTIPOCRECSALDO', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.pk.ctipocredito = this.mfiltros.pk_ctipocredito;
    this.registro.fvigencia = this.appService.dtoServicios.mradicacion.fcontable;
    this.registrarEtiqueta(this.registro, this.componenteprincipal.ltipocredito, 'pk.ctipocredito', 'ntipocredito');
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.csaldo, t.pk.ctipocredito, t.pk.cestadooperacion desc ', this.mfiltros, this.mfiltrosesp);
    consulta.cantidad = 500;

    consulta.addSubquery('TcarEstadoOperacion', 'nombre', 'nestadoope', 'i.pk = t.pk.cestadooperacion');
    consulta.addSubquery('TmonSaldo', 'nombre', 'nsaldo', 'i.pk = t.pk.csaldo');
    consulta.addSubquery('TmonSaldo', 'codigocontable', 'ccontableperfil', 'i.pk = t.pk.csaldo');
    consulta.addSubquery('TgenTipoCredito', 'nombre', 'ntipocredito', 'i.pk = t.pk.ctipocredito');
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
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
    this.lovsaldo.mfiltros.cmodulo = 7;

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
