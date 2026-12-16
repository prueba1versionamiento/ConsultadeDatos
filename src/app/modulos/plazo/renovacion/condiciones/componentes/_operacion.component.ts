import { Component, OnInit, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';

import { SharedModule } from '../../../../../util/shared/shared.module';

@Component({
  selector: 'app-operacion',
  templateUrl: 'operacion.html',
  standalone: true,
  imports: [SharedModule]
})
export class OperacionComponent extends BaseComponent implements OnInit, AfterViewInit {

  isCancelado = false;
  operacioncartera: boolean = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TplaOperacion', 'TPLAOPERACION', true, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
    this.mcampos.camposfecha.faprobacion = null;
    this.mcampos.camposfecha.fapertura = null;
    this.mcampos.camposfecha.fvencimiento = null;
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    //
  }

  actualizar() {
    super.actualizar();
  }

  eliminar() {
    super.eliminar();
  }

  cancelar() {
    //
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {
  }

  public crearDtoConsulta(): Consulta {
    const consulta = super.crearConsulta(this.entityBean, 'N', null, this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.csucursal = t.csucursal and i.pk.ccompania = t.ccompania');
    consulta.addSubquery('TgenAgencia', 'nombre', 'nagencia', 'i.pk.csucursal = t.csucursal and i.pk.cagencia = t.cagencia and i.pk.ccompania = t.ccompania');
    consulta.addSubquery('TgenProducto', 'nombre', 'nproducto', 'i.pk.cmodulo = t.cmodulo and i.pk.cproducto = t.cproducto');
    consulta.addSubquery('TgenTipoProducto', 'nombre', 'ntipoproducto', 'i.pk.cmodulo = t.cmodulo and i.pk.cproducto = t.cproducto and i.pk.ctipoproducto = t.ctipoproducto');
    consulta.addSubquery('TplaEstatus', 'nombre', 'nestatus', 'i.pk = t.cestatus');
    consulta.addSubquery('TgenFrecuencia', 'nombre', 'nfrecuencia', 'i.pk = t.cfrecuecia');
    consulta.addSubqueryPorSentencia(
      `select ope.pk 
       from TcarOperacion ope 
       inner join TcarOperacionGarantia opergar on ope.pk = opergar.pk.coperacion 
       inner join TgarOperacion gar on opergar.pk.coperaciongarantia = gar.pk 
       where gar.numtitulovalor = t.pk 
         and gar.ctipogarantia = 'A22' 
         and gar.ctipobien = '340' 
         and ope.cestatus = 'VIG'`,
      "noperacioncartera");
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta(coperacion: string) {
    // this.mfiltros.pk = coperacion;
    this.mfiltrosigual.pk = coperacion;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    this.operacioncartera = false;
    super.postQueryEntityBean(resp);
    if (resp.cod !== 'OK') {
      return;
    }

    if (resp.TPLAOPERACION != null && resp.TPLAOPERACION.cestatus == "CAN") {
      this.isCancelado = true;
    }

    this.generaCamposFechaRegistro(this.registro);
    this.verificarOperacion(this.registro);

  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {

  }

  public crearDtoMantenimiento() {
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp);
  }

  public actualizaRenovacion() {
    if (this.operacioncartera) {
      this.mostrarMensajeError('ACTUALIZACIÓN NO PERMITIDA, LA OPERACIÓN ES GARANTÍA DE CRÉDITO VIGENTE.');
      return;
    }

    if (!this.estaVacio(this.registro.renovable) && this.registro.renovable === false) {
      this.registro.capitalizaintereses = false;
    }
  }

  public verificarOperacion(reg: any) {
    if (!this.estaVacio(reg.mdatos.noperacioncartera)) {
      if (!this.estaVacio(reg.renovable) && reg.renovable) {
        this.operacioncartera = true;
      }
    } else {
      this.operacioncartera = false;
    }
  }

}
