import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-saldos-clasificacion',
  templateUrl: 'saldosClasificacion.html',
  standalone: true,
  imports: [SharedModule, JasperModule],
})
export class SaldosClasificacionComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(JasperComponent, { static: false })
  public jasper: JasperComponent;


  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'SALDOSCLASIFICACION', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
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


  // Inicia CONSULTA *********************
  consultar() {

  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {

  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    // No tiene grabar.
  }

  descargarReporte(): void {
    this.jasper.nombreReporteJasper = '7/saldoscalificacion.jasper';
    this.jasper.nombreArchivo = 'SALDOS-CLASIFICACION';
    this.jasper.parametros.fcalificacion = super.fechaToInteger(this.mcampos.fcalificacion);
    this.jasper.generaReporteCore();
  }


}
