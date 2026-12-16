import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '../../../../../util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-interes-pagado',
  templateUrl: 'interesPagado.html',
  standalone: true,
  imports: [SharedModule, JasperModule]
})
export class InteresPagadoComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('pagado', { static: false })
  public jasperpagado: JasperComponent;

  @ViewChild('consolidado', { static: false })
  public jasperconsolidado: JasperComponent;

  @ViewChild('obldiario', { static: false })
  public jasperobldiario: JasperComponent;

  public maxDateValue = null;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'INTERESPORCOBRAR', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);

    let fayer = this.integerToDate(Number(this.appService.dtoServicios.mradicacion.fcontable));
    fayer.setDate(fayer.getDate() - 1);

    this.maxDateValue = fayer;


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
  }

  public postCommit(resp: any) {
  }



  public descargarReporteInteresPagado(): void {

    if (this.estaVacio(this.mcampos.fcalculo)) {
      return this.mostrarMensajeError('FALTA INGRESAR LA FECHA DE CONSULTA')
    }
    this.jasperpagado.nombreReporteJasper = '42/interesesPagados.jasper';
    this.jasperpagado.nombreArchivo = 'INTERES_PAGADO';

    // Agregar parametros
    this.jasperpagado.parametros.finterespagado = this.fechaToInteger(this.mcampos.fcalculo);
    var fechaanio = this.fechaToInteger(this.mcampos.fcalculo);
    this.jasperpagado.parametros.finicioanio = (parseInt(fechaanio.toString().substring(0, 4)) * 10000) + 101; // crea el año presente

    this.jasperpagado.generaReporteCore();
  }

  public descargarReporteConsolidado(): void {

    if (this.estaVacio(this.mcampos.fcalculo)) {
      return this.mostrarMensajeError('FALTA INGRESAR LA FECHA DE CONSULTA')
    }
    this.jasperconsolidado.nombreReporteJasper = '42/consolidado.jasper';
    this.jasperconsolidado.nombreArchivo = 'CONSOLIDADO';

    // Agregar parametros
    this.jasperconsolidado.parametros.fcorte = this.fechaToInteger(this.mcampos.fcalculo);

    this.jasperconsolidado.generaReporteCore();
  }



  public descargarOblDiario(): void {

    if (this.estaVacio(this.mcampos.fcalculo)) {
      return this.mostrarMensajeError('FALTA INGRESAR LA FECHA DE CONSULTA')
    }

    let fcorte = this.fechaToInteger(this.mcampos.fcalculo);

    this.jasperobldiario.nombreReporteJasper = '42/obligacionesInteresDiario.jasper';
    this.jasperobldiario.nombreArchivo = 'OBLIGACIONES_INTERES_DIARIO_' + fcorte;

    // Agregar parametros
    this.jasperobldiario.parametros.fcorte = this.fechaToInteger(this.mcampos.fcalculo);

    this.jasperobldiario.generaReporteCore();
  }



}
