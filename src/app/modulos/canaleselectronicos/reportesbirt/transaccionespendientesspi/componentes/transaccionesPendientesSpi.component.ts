import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-transacciones-pendientes',
  templateUrl: 'transaccionesPendientesSpi.html',
  standalone: true,
  imports: [SharedModule, JasperModule]
})
export class TransaccionesPendientesSpiComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: false }) formFiltros: NgForm;

  @ViewChild('reporte', { static: false })
  public jasper: JasperComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'TRANSACCIONESPENDIENTES', false, false);
    this.componentehijo = this;
  }

  public maxDateValue: Date = new Date();

  ngOnInit() {
    super.init(this.formFiltros);
    this.maxDateValue = this.fechaactual;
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

  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  public postQuery(resp: any) {

  }

  grabar(): void {
    // No tiene grabar.
  }

  public postCommit(resp: any) {
  }


  consultarCatalogos(): void {

  }

  actualizarmaxDateValue() {
    const factualint = this.fechaToInteger(this.fechaactual);

    if (this.mcampos.fdesde) {
      const anio = this.mcampos.fdesde.getFullYear();
      const mes = this.mcampos.fdesde.getMonth() + 1;

      // Día 0 del siguiente mes = último día del mes actual
      this.maxDateValue = new Date(anio, mes, 0);
      const maxDateValueInt = this.fechaToInteger(this.maxDateValue);

      if (factualint <= maxDateValueInt) {
        this.mcampos.fhasta = this.fechaactual;
      } else {
        this.mcampos.fhasta = this.maxDateValue;
      }
    }
  }

  reporteRegistros(): void {
    this.jasper.parametros.codConexion = 'SQL';

    this.jasper.parametros.fdesde = this.fechaToInteger(this.mcampos.fdesde);
    this.jasper.parametros.fhasta = this.fechaToInteger(this.mcampos.fhasta);
    this.jasper.nombreReporteJasper = '45/spi_transaccionespendientes.jasper';
    this.jasper.nombreArchivo = 'TRANSFERENCIAS PENDIENTES (SPI4)';
    this.jasper.generaReporteCore();
  }
}
