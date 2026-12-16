import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';

import { LovActivosComponent } from '@cima/modulos/activosfijos/lov/activos/componentes/lov.activos.component';
import { OperacionActivoComponent } from './_operacionActivo.component';
import { OperacionCuotaComponent } from '../../ingresoactivo/componentes/_operacionCuota.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-ingreso-activo-parte',
  templateUrl: 'ingresoActivoParte.html',
  standalone: true,
  imports: [SharedModule, LovActivosComponent, OperacionActivoComponent, OperacionCuotaComponent],
})
export class IngresoActivoParteComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(OperacionActivoComponent, { static: false })
  operacion: OperacionActivoComponent;

  @ViewChild(OperacionCuotaComponent, { static: false })
  opeCuota: OperacionCuotaComponent;

  @ViewChild('activoparte', { static: false })
  private lovActivos: LovActivosComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'INGRESOACTIVOPARTE', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
    this.consultarCatalogos();
  }

  selectRegistro(registro: any) {
    // No existe para el padre
  }

  crearNuevo() {
    // No existe para el padre
  }

  actualizar() {
    // No existe para el padre
  }

  eliminar() {
    // No existe para el padre
  }

  cancelar() {
    // No existe para el padre
  }

  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta() {
    this.fijarFiltrosConsulta();
    const conOpeActivo = this.operacion.crearDtoConsulta();
    this.addConsultaPorAlias(this.operacion.alias, conOpeActivo);

    const conOpeCuota = this.opeCuota.crearDtoConsulta();
    this.addConsultaPorAlias(this.opeCuota.alias, conOpeCuota);

    const conOpeCampos = this.operacion.opeInfAdicional.crearDtoConsulta();
    this.addConsultaPorAlias(this.operacion.opeInfAdicional.alias, conOpeCampos);
  }

  private fijarFiltrosConsulta() {
    this.operacion.fijarFiltrosConsulta();
    this.opeCuota.fijarFiltrosConsulta();
    this.operacion.opeInfAdicional.fijarFiltrosConsulta();
  }

  validaFiltrosConsulta(): boolean {
    return this.operacion.validaFiltrosRequeridos() && this.opeCuota.validaFiltrosRequeridos() && this.operacion.opeInfAdicional.validaFiltrosRequeridos();
  }

  public postQuery(resp: any) {
    this.operacion.postQueryEntityBean(resp);
    this.opeCuota.postQueryEntityBean(resp);
    this.operacion.opeInfAdicional.postQuery(resp);

    this.operacion.cambiarSucursal(this.operacion.registro.csucursal);
  }

  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.rqMantenimiento.coperacion = this.mcampos.pk;
    super.addMantenimientoPorAlias(this.operacion.alias, this.operacion.getMantenimiento(1));
    super.addMantenimientoPorAlias(this.operacion.opeInfAdicional.alias, this.operacion.opeInfAdicional.getMantenimiento(2, false, 'TacfOperacion', 'pk', 'pk.coperacion'));

    super.grabar();
  }

  validaGrabar() {
    return this.operacion.validaGrabar() && this.operacion.opeInfAdicional.validaGrabar();
  }

  public crearDtoMantenimiento() {
    // No existe para el padre
  }

  public postCommit(resp: any) {
    this.operacion.postCommitEntityBean(resp, this.getDtoMantenimiento(this.operacion.alias));
    this.operacion.opeInfAdicional.postCommitEntityBean(resp, this.getDtoMantenimiento(this.operacion.opeInfAdicional.alias));

    if (resp.cod === 'OK') {
      this.opeCuota.mfiltrosigual.pk_coperacion = this.operacion.registro.pk;
      this.opeCuota.consultar();
    }
  }

  mostrarLovActivos(): void {
    this.lovActivos.mfiltrosesp.cestatus = 'in (\'ING\', \'VIG\')';
    this.lovActivos.mfiltrosigual.esactivoprincipal = false;
    if (!this.lovActivos.consulto) {
      this.lovActivos.consultar();
    }
    this.lovActivos.showDialog();
  }

  fijarLovActivoSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.pk = reg.registro.cope;
      this.mcampos.nactivo = reg.registro.nombre;

      this.operacion.mfiltrosigual.pk = reg.registro.cope;
      this.opeCuota.mfiltrosigual.pk_coperacion = reg.registro.cope;
      this.operacion.opeInfAdicional.mfiltrosigual.pk_coperacion = reg.registro.cope;

      this.consultar();
    }
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consultaProf = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, { pk_ccatalogo: 9373, activo: true });
    consultaProf.cantidad = 20;
    this.addConsultaCatalogos('METODODEPREC', consultaProf, this.operacion.lmetodosdepreciacion, super.llenaListaCatalogo, 'pk.cdetalle');

    const consultaTipoFecha = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, { pk_ccatalogo: 9374, activo: true });
    consultaTipoFecha.cantidad = 20;
    this.addConsultaCatalogos('TIPOFECHADEPREC', consultaTipoFecha, this.operacion.ltipofechadepreciacion, super.llenaListaCatalogo, 'pk.cdetalle');

    const consultaTipoParte = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, { pk_ccatalogo: 9376, activo: true });
    consultaTipoParte.cantidad = 20;
    this.addConsultaCatalogos('TIPOPARTE', consultaTipoParte, this.operacion.ltipoparte, super.llenaListaCatalogo, 'pk.cdetalle');

    // const consultaFrec = super.crearConsulta('TgenFrecuencia', 'Y', 't.nombre', {}, {});
    // consultaFrec.cantidad = 100;
    // this.addConsultaCatalogos('FRECUENCIA', consultaFrec, this.operacion.lfrecuencia, super.llenaListaCatalogo, 'pk');

    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
    consultaSucursal.cantidad = 1000;
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.operacion.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

    const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
    consultaAgencia.cantidad = 1000;
    this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.operacion.lagenciastotal, super.llenaListaCatalogo);

    const consultaArea = super.crearConsulta('TgenArea', 'Y', 't.nombre', {}, {}, { "activo": 1 });
    consultaArea.cantidad = 1000;
    this.addConsultaCatalogos('AREA', consultaArea, this.operacion.lareas, super.llenaListaCatalogo, 'pk.carea');

    const consultaMoneda = super.crearConsulta('TgenMoneda', 'Y', 't.nombre', {}, {});
    this.addConsultaCatalogos('MONEDAS', consultaMoneda, this.operacion.lmonedas, this.llenaListaCatalogo, 'pk', this.componentehijo);

    this.ejecutarConsultaCatalogos();
  }

}
