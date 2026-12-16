import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '../../../../../util/componentes/jasper/componentes/jasper.component';
import { LovOperacionTesoreriaComponent } from '../../../lov/operacion/componentes/lov.operacionTesoreria.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../../util/componentes/jasper/jasper.module';
@Component({
  selector: 'app-cancelacion-inversion',
  templateUrl: 'cancelacionInversion.html',
  standalone: true,
  imports: [SharedModule, JasperModule, LovOperacionTesoreriaComponent],
})
export class CancelacionInversionComponent extends BaseComponent implements OnInit, AfterViewInit {
  @ViewChild(LovOperacionTesoreriaComponent, { static: false })
  lovOperacionTesoreria: LovOperacionTesoreriaComponent;

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('porfecha', { static: false })
  public jasperporfecha: JasperComponent;

  @ViewChild('porrangofechas', { static: false })
  public jasperporrangofechas: JasperComponent;

  public maxDateValue = null;

  public fcontable = null;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'SALDOSPORCODIGOCONTABLE', false, false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);
    this.fcontable = this.integerToDate(Number(this.appService.dtoServicios.mradicacion.fcontable));
    let fayer = this.integerToDate(Number(this.appService.dtoServicios.mradicacion.fcontable));
    fayer.setDate(fayer.getDate() - 1);
    this.maxDateValue = fayer;
  }

  ngAfterViewInit() {
    if (!this.estaVacio(this.lovOperacionTesoreria)) {
      this.lovOperacionTesoreria.tran = this.tran;
      this.lovOperacionTesoreria.busquedaPorCliente = false;
      this.lovOperacionTesoreria.mfiltros = { cestatus: 'CAN' };
    }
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

  public manejarDatosLovOperacionPlazo(resp: any) {
    if (resp.cod !== 'OK') {
      return;
    }
    // this.mfiltrosigual.pk = resp.OPERACION[0].coperacion;
    this.mcampos.coperacion = resp.OPERACION[0].coperacion;
    this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
    this.mcampos.csolicitud = resp.TTESOPERACION[0].csolicitud;
    this.consultar();
  }

  fijarLovOperacionSelec(reg: any): void {
    this.limpiarMensajes();
    this.mfiltrosigual.pk = reg.registro.coperacion;
    this.mcampos.coperacion = reg.registro.coperacion;
    this.mcampos.cmoneda = reg.registro.cmoneda;
    this.mcampos.csolicitud = reg.registro.csolicitud
    this.consultar();
  }

  public descargarReporteCancelado(): void {

    if (this.estaVacio(this.mcampos.coperacion)) {
      return this.mostrarMensajeError('FALTA EL VALOR DEL NUMERO DE INVERSION')
    }
    this.jasperporfecha.nombreReporteJasper = '11/cancelacionInversion.jasper';
    this.jasperporfecha.nombreArchivo = 'CANCELACION_INVERSION_' + this.mcampos.coperacion;

    // Agregar parametros
    this.jasperporfecha.parametros.coperacion = this.mcampos.coperacion;

    this.jasperporfecha.generaReporteCore();
  }

  public descargarReportePorRangoFecha(): void {

    if (this.estaVacio(this.mcampos.finicio)) {
      return this.mostrarMensajeError('FALTA INGRESAR LA FECHA DE INICIO')
    }

    if (this.estaVacio(this.mcampos.ffin)) {
      return this.mostrarMensajeError('FALTA INGRESAR LA FECHA DE FIN')
    }
    this.jasperporrangofechas.nombreReporteJasper = '11/inversionescanceladas.jasper';
    this.jasperporrangofechas.nombreArchivo = 'INVERSIONES_CANCELADAS';

    // Agregar parametros
    this.jasperporrangofechas.parametros.finicio = this.fechaToInteger(this.mcampos.finicio);
    this.jasperporrangofechas.parametros.ffin = this.fechaToInteger(this.mcampos.ffin);

    this.jasperporrangofechas.generaReporteCore();
  }

}
