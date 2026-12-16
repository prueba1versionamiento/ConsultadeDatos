import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-pagos-realizados-cosede',
  templateUrl: 'pagosRealizadosCosede.html',
  standalone: true,
  imports: [SharedModule, JasperModule]
})
export class PagosRealizadosCosedeComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: false }) formFiltros: NgForm;

  @ViewChild('reporte', { static: false })
  public jasper: JasperComponent;

  public lEntidadFinanciera = [];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'PAGOSCOSEDE', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultar();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
  }

  actualizar() {
  }

  eliminar() {
  }

  cancelar() {
  }

  consultar() {
    this.rqConsulta.CODIGOCONSULTA = 'DATOS-COAC-BIRT-COSEDE';
    super.consultar();
  }

  public postQuery(resp: any) {
    if (resp && resp.LISTACOSEDE) {
      this.lEntidadFinanciera = resp.LISTACOSEDE.map(item => item.CLREFERENCIA);
    }
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  grabar(): void {
    // No tiene grabar.
  }

  public postCommit(resp: any) {
  }

  consultarCatalogos(): void {

  }

  reporteRegistros(): void {
    this.jasper.parametros.codConexion = 'SQL';
    this.jasper.parametros.institucion = this.mcampos.nInstitucion;
    this.jasper.parametros.fdesde = this.fechaToInteger(this.mcampos.fdesde);
    this.jasper.parametros.fhasta = this.fechaToInteger(this.mcampos.fhasta);

    this.jasper.nombreReporteJasper = '45/tlt_pagoshechoscosede.jasper';
    this.jasper.nombreArchivo = 'PAGOS REALIZADOS COSEDE';
    this.jasper.generaReporteCore();
  }
}
