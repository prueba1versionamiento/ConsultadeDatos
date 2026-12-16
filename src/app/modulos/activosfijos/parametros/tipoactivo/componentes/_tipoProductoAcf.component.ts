import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-tipoproducto-acf',
  template: '',
  standalone: true,
  imports: [SharedModule]
})
export class TipoProductoAcfComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TacfTipoProducto', 'TACFTIPOPRODUCTO', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.llamarnuevo = false;
  }

  crearNuevo() {
    if (this.estaVacio(this.mfiltrosigual.pk_cmodulo)) {
      this.mostrarMensajeError('MODULO REQUERIDO');
      return;
    }
    super.crearNuevo();
    this.registro.pk.cmodulo = this.mfiltrosigual.pk_cmodulo;
    this.registro.pk.cproducto = this.mfiltrosigual.pk_cproducto;
    this.registro.ccatalogometododeprec = 9373;
    this.registro.ccatalogofechadeprec = 9374;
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cmodulo', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.addSubquery('TconCatalogo', 'nombre', 'ncuenta', 'i.pk.ccompania = t.ccompania and i.pk.ccuenta = t.ccuenta');
    consulta.addSubquery('TconCatalogo', 'nombre', 'ncuentafin', 'i.pk.ccompania = t.ccompania and i.pk.ccuenta = t.ccuentafin');
    consulta.addSubquery('TconCatalogo', 'nombre', 'ncuentadepreciacion', 'i.pk.ccompania = t.ccompania and i.pk.ccuenta = t.cuentadepreciacion');
    consulta.addSubquery('TconCatalogo', 'nombre', 'ncuentadepreciacionfin', 'i.pk.ccompania = t.ccompania and i.pk.ccuenta = t.cuentadepreciacionfin');
    consulta.addSubquery('TconCatalogo', 'nombre', 'ncuentagastodepreciacion', 'i.pk.ccompania = t.ccompania and i.pk.ccuenta = t.cuentagastodepreciacion');

    consulta.cantidad = 10000;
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
}
