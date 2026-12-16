import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovCuentasContablesComponent } from '../../../lov/cuentascontables/componentes/lov.cuentasContables.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../../util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-plan-cuentas',
  templateUrl: 'planCuentas.html',
  standalone: true,
  imports: [SharedModule, LovCuentasContablesComponent, JasperModule],
})
export class PlanCuentasComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovCuentasContablesComponent, { static: false })
  private lovcuentasContables: LovCuentasContablesComponent;

  @ViewChild(JasperComponent, { static: false })
  public jasper: JasperComponent;

  private lovcuentainicio = true;
  public todasLasCuentas = true;


  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'PLANCUENTAS', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultar();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.optlock = 0;
  }

  actualizar() {
    super.actualizar();
  }

  eliminar() {
    super.eliminar();
  }

  cancelar() {
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.rqConsulta.CODIGOCONSULTA = 'RANGOS-CONTABILIDAD';
    super.consultar();
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    this.mcampos.resp = resp;
    this.mcampos.cuentainicio = resp.cuentainicio;
    this.mcampos.cuentafin = resp.cuentafin;
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    // No tiene grabar.
  }

  public actualizarTodasCuentas() {
    if (this.todasLasCuentas) {
      this.mcampos.cuentainicio = this.mcampos.resp.cuentainicio;
      this.mcampos.cuentafin = this.mcampos.resp.cuentafin;
    }
  }

  // Valida si la sucursal inicio y sucursal fin son iguales.
  public isMismaSucursal(): boolean {
    if (this.mcampos.sucinicio === this.mcampos.sucfin) {
      return true;
    }
    return false;
  }

  /**Muestra lov de cuentas contables */
  public mostrarlovcuentasContablesIni(): void {
    this.lovcuentainicio = true;
    this.lovcuentasContables.mfiltros.movimiento = true;
    this.lovcuentasContables.showDialog();
  }

  /**Muestra lov de cuentas contables */
  public mostrarlovcuentasContablesFin(): void {
    this.lovcuentainicio = false;
    this.lovcuentasContables.mfiltros.movimiento = false;
    this.lovcuentasContables.showDialog();
  }

  /**Retorno de lov de cuentas contables. */
  public fijarLovCuentasContableSelec(reg: any): void {
    if (reg.registro !== undefined) {
      if (this.lovcuentainicio) {
        this.mcampos.cuentainicio = reg.registro.pk.ccuenta;
      } else {
        this.mcampos.cuentafin = reg.registro.pk.ccuenta;
      }

    }
  }



  descargarReporte(): void {
    this.jasper.nombreReporteJasper = '10/plancuentas.jasper';
    this.jasper.nombreArchivo = 'PLAN-CUENTAS';

    // Agregar parametros
    this.jasper.parametros.cuentainicio = this.mcampos.cuentainicio;
    this.jasper.parametros.cuentafin = this.mcampos.cuentafin;

    this.jasper.generaReporteCore();
  }


}
