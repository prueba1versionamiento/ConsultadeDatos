import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ConfirmationService, SelectItem } from 'primeng/api';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { SelectButtonModule } from 'primeng/selectbutton';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-reporte-pagoSpi',
  templateUrl: 'reportePagosSpi.html',
  standalone: true,
  imports: [SharedModule, SelectButtonModule, JasperModule]
})
export class ReportePagosSpiComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('reportespi', { static: true })
  public jasperspi: JasperComponent;

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];

  public diames;

  constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
    super(router, appService, 'ABSTRACT', 'SPI', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
    const d = new Date();
    const m = new Date();
    d.setMonth(d.getMonth() - 1);
    m.setMonth(m.getMonth());
    this.mcampos.camposfecha.finicio = d;
    this.mcampos.camposfecha.ffin = m;
    this.consultar();
  }

  consultar() {
    super.consultar();
  }

  ngAfterViewInit() {
    this.consultarCatalogos();
  }

  crearNuevo() {

  }

  actualizar() {
    //
  }

  eliminar() {
    //
  }

  cancelar() {
    //
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);

  }

  grabar(): void {
    //
  }

  public postCommit(resp: any) {
    this.calcularTiempo();
  }

  calcularTiempo() {
    if (this.mcampos.camposfecha.finicio) {
      let finicio = this.mcampos.camposfecha.finicio;
      let ffin = this.mcampos.camposfecha.ffin;
      finicio = new Date(finicio);
      ffin = new Date(ffin);
      const tiempoDif = Math.abs(ffin - finicio);
      let diames = (tiempoDif / (1000 * 3600 * 24));
      diames = Number(diames.toFixed(2));
      this.diames = diames;
    }

    if (this.diames > 31) {
      this.mostrarMensajeError("RANGO DE FECHA NO PUEDE SER MAYOR A 31 DIAS");
      return;
    }

  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();
    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.pk.csucursal', {}, {});
    consultaSucursal.cantidad = 100;
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');
    this.ejecutarConsultaCatalogos();
  }

  descargarReporteSpi(): void {
    this.calcularTiempo();
    if (this.diames < 32) {
      this.jasperspi.nombreReporteJasper = '17/pagoporspi.jasper';
      this.jasperspi.nombreArchivo = 'REPORTE_PAGOS_POR_SPI';
      this.jasperspi.parametros.finicio = this.fechaToInteger(this.mcampos.camposfecha.finicio);
      this.jasperspi.parametros.ffin = this.fechaToInteger(this.mcampos.camposfecha.ffin);
      this.jasperspi.agregarparametrosgenerales();
      this.jasperspi.agregarParametrosCore();
      this.rqMantenimiento.mdatos['parametros'] = this.jasperspi.parametros;
      this.rqMantenimiento.mdatos['finicio'] = this.fechaToInteger(this.mcampos.camposfecha.finicio);
      this.rqMantenimiento.mdatos['ffin'] = this.fechaToInteger(this.mcampos.camposfecha.ffin);

      this.jasperspi.generaReporteCore(this.mod, this.tran, 'REPORTE GENERADO', true);
    } else {
      this.mostrarMensajeError("RANGO DE FECHA NO PUEDE SER MAYOR A 31 DIAS");
    }
  }
}
