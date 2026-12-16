import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '../../../../../../../util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';


@Component({
  selector: 'app-tabla-amortizacion',
  templateUrl: '_tablaAmortizacion.html',
  standalone: true,
  imports: [SharedModule, JasperModule]
})
export class TablaAmortizacionComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('tblapagos', { static: false })
  public jasper: JasperComponent;

  @ViewChild('tblamort', { static: false })
  public tblamort: JasperComponent;

  public mtotales: any = {};

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'TABLA', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);

  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    // No existe para la consulta de tabla amortizacion
  }

  actualizar() {
    // No existe para la consulta de tabla amortizacion
  }

  eliminar() {
    // No existe para la consulta de tabla amortizacion
  }

  cancelar() {
    // No existe para la consulta de tabla amortizacion
  }

  public selectRegistro(registro: any) {
    // No existe para la consulta de tabla amortizacion
  }

  // Inicia CONSULTA *********************
  consultar() {
    if (this.mfiltros.coperacion === 0 || this.mfiltros.coperacion === undefined) {
      this.mostrarMensajeError('OPERACIÓN REQUERIDA');
      return;
    }
    this.rqConsulta.coperacion = this.mfiltros.coperacion;
    this.rqConsulta.mdatos.CODIGOCONSULTA = 'CONSULTATABLAPAGOSOBLIGACION';
    super.consultar();
  }

  public consultarAnterior() {
    if (this.mfiltros.coperacion === 0 || this.mfiltros.coperacion === undefined) {
      this.mostrarMensajeError('OPERACIÓN REQUERIDA');
      return;
    }
    super.consultarAnterior();
  }

  public consultarSiguiente() {
    if (this.mfiltros.coperacion === 0 || this.mfiltros.coperacion === undefined) {
      this.mostrarMensajeError('OPERACIÓN REQUERIDA');
      return;
    }
    super.consultarSiguiente();
  }

  public fijarFiltrosConsulta() {
    // No existe para la consulta de tabla amortizacion
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);

    if (resp.cod !== 'OK') {
      return;
    }
    this.lregistros = resp.TABLA;
    this.mtotales = resp.TOTALES[0];
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    // No existe para la consulta de tabla amortizacion
  }

  public crearDtoMantenimiento() {
    // No existe para la consulta de tabla amortizacion
  }

  public postCommit(resp: any) {
    // No existe para la consulta de tabla amortizacion
  }

  descargarReporteTablaPagos(): void {
    // this.jasper.nombreReporteJasper = '6/tablaamortizacion.jasper';
    // this.jasper.nombreArchivo = 'TABLA_PAGOS_' + this.mfiltros.coperacion;

    // // Agregar parametros
    // this.jasper.parametros.coperacion = this.mfiltros.coperacion;
    // this.jasper.parametros.sucursal = this.appService.dtoServicios.mradicacion.nsucursal;
    // this.jasper.parametros.oficina = this.appService.dtoServicios.mradicacion.nagencia;

    // this.jasper.generaReporteCore();
  }

  descargarReporteTablaAmort(): void {
    this.tblamort.nombreReporteJasper = '42/tablaamortizacion.jasper';
    this.tblamort.nombreArchivo = 'TABLA_AMORTIZACION_' + this.mcampos.coperacion;

    // Agregar parametros
    this.tblamort.parametros.coperacion = this.mcampos.coperacion;
    this.tblamort.parametros.sucursal = this.appService.dtoServicios.mradicacion.nsucursal;
    this.tblamort.parametros.oficina = this.appService.dtoServicios.mradicacion.nagencia;

    this.tblamort.generaReporteCore();
  }

}
