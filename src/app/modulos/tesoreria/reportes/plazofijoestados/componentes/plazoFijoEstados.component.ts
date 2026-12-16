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
  selector: 'app-reporte-plazofijoestados',
  templateUrl: 'plazoFijoEstados.html',
  standalone: true,
  imports: [SharedModule, SelectButtonModule, JasperModule],
})
export class PlazoFijoEstadosComponent extends BaseComponent implements OnInit, AfterViewInit {
  public fechaCalculada = null;
  public minDateValue = null;
  public fcontable = null;

  onChangeInitDate() {
    this.mcampos.ffin = this.sumarDias(this.mcampos.finicio, 30)
  }

  onChangeFinishDate() {
    this.mcampos.finicio = this.sumarDias(this.mcampos.ffin, -30)
  }



  sumarDias(fecha, dias) {
    let fechaAux = new Date(fecha);
    fechaAux.setDate(fechaAux.getDate() + dias);
    return fechaAux;
  }

  calcularFecha() {
    let fhasta = this.mcampos.finicio;
    this.fechaCalculada = this.agregarDias(fhasta, 30);
    this.mcampos.ffin = "";
    if (this.fechaToInteger(this.fechaCalculada) >= this.fechaToInteger(this.fcontable)) {
      this.fechaCalculada = this.fcontable;
    }

  }


  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('reporteVigente', { static: true })
  public jasperVigente: JasperComponent;

  @ViewChild('reporteCancelado', { static: true })
  public jasperCancelado: JasperComponent;



  constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
    super(router, appService, 'Abstract', 'PLAZOFIJOSTADO', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.fcontable = new Date()
  }

  ngAfterViewInit() {

  }


  descargarReportePlazoFijoVigente(): void {
    if (!this.mcampos.finicio || !this.mcampos.ffin) {
      this.mostrarMensajeWarn("Ingrese Fecha")
      return
    }
    this.jasperVigente.nombreReporteJasper = '11/plazoFijoVigente.jasper';
    this.jasperVigente.nombreArchivo = 'PLAZO_FIJO_VIGENTE';
    this.jasperVigente.parametros.fdesde = this.fechaToInteger(this.mcampos.finicio);
    this.jasperVigente.parametros.fhasta = this.fechaToInteger(this.mcampos.ffin);
    this.jasperVigente.generaReporteCore();
  }

  descargarReportePlazoFijoCancelado(): void {
    if (!this.mcampos.finicio || !this.mcampos.ffin) {
      this.mostrarMensajeWarn("Ingrese Fecha")
      return
    }
    this.jasperCancelado.nombreReporteJasper = '11/plazoFijoCancelado.jasper';
    this.jasperCancelado.nombreArchivo = 'PLAZO_FIJO_CANCELADO';
    this.jasperCancelado.parametros.fdesde = this.fechaToInteger(this.mcampos.finicio);
    this.jasperCancelado.parametros.fhasta = this.fechaToInteger(this.mcampos.ffin);
    this.jasperCancelado.generaReporteCore();
  }

}
