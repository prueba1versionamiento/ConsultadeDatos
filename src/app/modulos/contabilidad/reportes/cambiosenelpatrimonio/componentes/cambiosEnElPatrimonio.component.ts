import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';

@Component({
  selector: 'app-cambios-en-el-patrimonio',
  templateUrl: 'cambiosEnElPatrimonio.html',
  standalone: false
})
export class CambiosEnElPatrimonioComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(JasperComponent, { static: false })
  public jasper: JasperComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'CAMBIOSENELPATRIMONIO', false, false);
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
    this.lmantenimiento = [];
    this.rqMantenimiento.fejecucion = super.fechaToInteger(this.mcampos.fdesde);
    super.grabar();
  }

  public postCommit(resp: any) {
    this.limpiarMensajes();
    this.generarReporte();
  }

  descargarReporte(): void {
    // Lllena la tabla tconsaldosusuario con el saldo ayer.
    // En post commit llama a generar el reporte.
    this.grabar();
  }

  private generarReporte() {
    this.jasper.nombreReporteJasper = '10/cambiosenelpatrimonio.jasper';
    this.jasper.nombreArchivo = 'CAMBIOS-EN-EL-PATRIMONIO';

    this.jasper.parametros.fdesde = super.fechaToInteger(this.mcampos.fdesde);
    this.jasper.parametros.fhasta = super.fechaToInteger(this.mcampos.fhasta);
    this.jasper.parametros.particioninicio = parseInt(this.jasper.parametros.fdesde.toString().substring(0, 6), 10);
    this.jasper.parametros.particionfin = parseInt(this.jasper.parametros.fhasta.toString().substring(0, 6), 10);

    this.jasper.generaReporteCore();
  }


}
