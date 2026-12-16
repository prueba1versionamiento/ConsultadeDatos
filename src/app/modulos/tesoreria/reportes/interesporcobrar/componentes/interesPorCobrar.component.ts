import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '../../../../../util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../../util/componentes/jasper/jasper.module';


@Component({
  selector: 'app-interes-cobrar',
  templateUrl: 'interesPorCobrar.html',
  standalone: true,
  imports: [SharedModule, JasperModule],
})
export class InteresPorCobrarComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('porcobrar', { static: false })
  public jasperporcobrar: JasperComponent;

  @ViewChild('cobrado', { static: false })
  public jaspercobrado: JasperComponent;

  public lnivel: SelectItem[] = [{ label: '...', value: null }];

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

  public descargarReporteInteresPorCobrar(): void {

    if (this.estaVacio(this.mcampos.fcalculo)) {
      return this.mostrarMensajeError('FALTA INGRESAR LA FECHA DE CONSULTA')
    }
    this.jasperporcobrar.nombreReporteJasper = '11/interesesPorCobrar.jasper';
    this.jasperporcobrar.nombreArchivo = 'INTERES_POR_COBRAR';

    // Agregar parametros
    this.jasperporcobrar.parametros.finteresporcobrar = this.fechaToInteger(this.mcampos.fcalculo);

    this.jasperporcobrar.generaReporteCore();
  }

  public descargarReporteInteresCobrado(): void {

    if (this.estaVacio(this.mcampos.fcalculo)) {
      return this.mostrarMensajeError('FALTA INGRESAR LA FECHA DE CONSULTA')
    }
    this.jaspercobrado.nombreReporteJasper = '11/interesesCobrados.jasper';
    this.jaspercobrado.nombreArchivo = 'INTERES_COBRADO';

    // Agregar parametros
    this.jaspercobrado.parametros.finterescobrado = this.fechaToInteger(this.mcampos.fcalculo);
    var fechaanio = this.fechaToInteger(this.mcampos.fcalculo);
    this.jaspercobrado.parametros.finicioanio = (parseInt(fechaanio.toString().substring(0, 4)) * 10000) + 101; // crea el año presente

    this.jaspercobrado.generaReporteCore();
  }



  public descargarReporteInteresPagados(): void {

    if (this.estaVacio(this.mcampos.fcalculo)) {
      return this.mostrarMensajeError('CAMPOS REQUERIDOS')
    }
    this.jaspercobrado.nombreReporteJasper = '42/interesPagado.jasper';
    this.jaspercobrado.nombreArchivo = 'INTERES_PAGADO';

    // Agregar parametros
    this.jaspercobrado.parametros.finterespagado = this.fechaToInteger(this.mcampos.fcalculo);
    var fechaanio = this.fechaToInteger(this.mcampos.fcalculo);
    this.jaspercobrado.parametros.finicioanio = (parseInt(fechaanio.toString().substring(0, 4)) * 10000) + 101; // crea el año presente

    this.jaspercobrado.generaReporteCore();
  }


  public descargarReporteInteresPorPagar(): void {

    if (this.estaVacio(this.mcampos.fcalculo)) {
      return this.mostrarMensajeError('CAMPOS REQUERIDOS')
    }
    this.jasperporcobrar.nombreReporteJasper = '42/interesesPorPagar.jasper';
    this.jasperporcobrar.nombreArchivo = 'INTERES_POR_PAGAR';

    // Agregar parametros
    this.jasperporcobrar.parametros.finteresporpagar = this.fechaToInteger(this.mcampos.fcalculo);

    this.jasperporcobrar.generaReporteCore();
  }
}
