import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';

import { LovActivosComponent } from '@cima/modulos/activosfijos/lov/activos/componentes/lov.activos.component';
import { OperacionActivoComponent } from './_operacionActivo.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-transferir-activo',
  templateUrl: 'transferirActivo.html',
  standalone: true,
  imports: [SharedModule, LovActivosComponent, OperacionActivoComponent],
})
export class TransferirActivoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(OperacionActivoComponent, { static: false })
  operacion: OperacionActivoComponent;


  @ViewChild(LovActivosComponent, { static: false })
  private lovActivos: LovActivosComponent;

  public etiquetagrabar = 'Transferir Activo';

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'INGRESOACTIVO', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
    this.consultarCatalogos();
  }

  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta() {
    this.fijarFiltrosConsulta();
    const conOpeActivo = this.operacion.crearDtoConsulta();
    this.addConsultaPorAlias(this.operacion.alias, conOpeActivo);
  }

  private fijarFiltrosConsulta() {
    this.operacion.fijarFiltrosConsulta();
  }

  validaFiltrosConsulta(): boolean {
    return this.operacion.validaFiltrosRequeridos();
  }

  public postQuery(resp: any) {
    this.operacion.postQuery(resp);
  }

  grabar(): void {
    if (this.estaVacio(this.mcampos.pk)) {
      this.mostrarMensajeError('ACTIVO FIJO REQUERIDO');
      return;
    }
    if (this.estaVacio(this.operacion.mcampos.csucursaldestino)) {
      this.mostrarMensajeError('SUCURSAL DESTINO REQUERIDA');
      return;
    }
    if (this.operacion.registro.csucursal === this.operacion.mcampos.csucursaldestino) {
      this.mostrarMensajeError('SUCURSAL DESTINO TIENE QUE SER DIFERENTE A LA ACTUAL');
      return;
    }
    if (this.estaVacio(this.operacion.mcampos.cagenciadestino)) {
      this.mostrarMensajeError('AGENCIA DESTINO REQUERIDA');
      return;
    }
    if (this.estaVacio(this.operacion.mcampos.careadestino)) {
      this.mostrarMensajeError('AREA DESTINO REQUERIDA');
      return;
    }
    if (this.estaVacio(this.operacion.mcampos.ccargodestino)) {
      this.mostrarMensajeError('CARGO DESTINO REQUERIDA');
      return;
    }

    this.lmantenimiento = []; // Encerar Mantenimiento
    this.rqMantenimiento.coperacion = this.mcampos.pk;
    this.rqMantenimiento.cmoneda = this.operacion.registro.cmoneda;
    this.rqMantenimiento.monto = this.operacion.registro.valorcompra - this.operacion.registro.depreciacionacumulada;
    this.rqMantenimiento.mdatos.csucursaldestino = this.operacion.mcampos.csucursaldestino;
    this.rqMantenimiento.mdatos.cagenciadestino = this.operacion.mcampos.cagenciadestino;
    this.rqMantenimiento.mdatos.careadestino = this.operacion.mcampos.careadestino;
    this.rqMantenimiento.mdatos.ccargodestino = this.operacion.mcampos.ccargodestino;

    super.grabar({ multiplecommit: false });
  }

  validaGrabar() {
    return this.operacion.validaGrabar();
  }

  public crearDtoMantenimiento() {
    // No existe para el padre
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }

  mostrarLovActivos(): void {
    this.lovActivos.mfiltrosigual.cestatus = 'VIG';
    //this.lovActivos.mfiltrosesp.casignacion = 'is null';
    if (!this.lovActivos.consulto) {
      this.lovActivos.consultar();
    }
    this.lovActivos.showDialog();
  }

  fijarLovActivoSelec(reg: any): void {
    if (reg.registro !== undefined && reg.registro.casignacion != null) {
      this.mostrarMensajeError(`SE REQUIERE QUE EL ACTIVO [${reg.registro.cope}] SEA DEVUELTO AL RESPONSABLE DE ACTIVOS FIJOS`);
      return;
    }
    if (reg.registro !== undefined) {
      this.mcampos.pk = reg.registro.cope;
      this.mcampos.nactivo = reg.registro.nombre;

      this.operacion.mfiltrosigual.pk = reg.registro.cope;
      this.consultar();
    }
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();


    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
    consultaSucursal.cantidad = 1000;
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.operacion.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

    const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
    consultaAgencia.cantidad = 1000;
    this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.operacion.lagenciastotal, super.llenaListaCatalogo);

    const consultaArea = super.crearConsulta('TgenArea', 'Y', 't.nombre', {}, {}, { "activo": 1 });
    consultaArea.cantidad = 1000;
    this.addConsultaCatalogos('AREA', consultaArea, this.operacion.lareas, super.llenaListaCatalogo, 'pk.carea');

    this.ejecutarConsultaCatalogos();
  }

}
