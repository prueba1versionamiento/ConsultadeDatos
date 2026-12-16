import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '../../../../../../util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../../../util/componentes/jasper/jasper.module';
@Component({
  selector: 'app-saldo-tesoreria-porcodigo-contable',
  templateUrl: 'saldoTesoreriaPorCodigoContable.html',
  standalone: true,
  imports: [SharedModule, JasperModule]
})
export class SaldoTesoreriaPorCodigoContableComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('capital', { static: false })
  public jaspercapital: JasperComponent;

  @ViewChild('capitalsuc', { static: false })
  public jaspercapitalsuc: JasperComponent;

  @ViewChild('interes', { static: false })
  public jasperinteres: JasperComponent;

  @ViewChild('interessuc', { static: false })
  public jasperinteressuc: JasperComponent;


  public lnivel: SelectItem[] = [{ label: '...', value: null }];


  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'SALDOSPORCODIGOCONTABLE', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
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

  public descargarReporteCapital(): void {
    this.jaspercapital.parametros.fcalculo = this.fechaToInteger(this.mfiltros.fcalculo);
    this.jaspercapital.nombreReporteJasper = '11/saldosPorCodigoContable.jasper';
    this.jaspercapital.nombreArchivo = 'SALDOS-INVERSIONES-CAPITAL';
    this.jaspercapital.generaReporteCore();
  }

  public descargarReporteCapitalPorSucursal(): void {
    this.jaspercapitalsuc.parametros.fcalculo = this.fechaToInteger(this.mfiltros.fcalculo);
    this.jaspercapitalsuc.nombreReporteJasper = '11/saldosPorCodigoContableSucursal.jasper';
    this.jaspercapitalsuc.nombreArchivo = 'SALDOS-INVERSIONES-CAPITAL-SUCURSALES';
    this.jaspercapitalsuc.generaReporteCore();
  }

  public descargarReporteInteres(): void {
    this.jasperinteres.parametros.fcalculo = this.fechaToInteger(this.mfiltros.fcalculo);
    this.jasperinteres.nombreReporteJasper = '11/saldosInteresPorCodigoContable.jasper';
    this.jasperinteres.nombreArchivo = 'SALDOS-INVERSIONES-INTERES';
    this.jasperinteres.generaReporteCore();
  }

  public descargarReporteInteresPorSucursal(): void {
    this.jasperinteressuc.parametros.fcalculo = this.fechaToInteger(this.mfiltros.fcalculo);
    this.jasperinteressuc.nombreReporteJasper = '11/saldosInteresPorCodigoContableSucursal.jasper';
    this.jasperinteressuc.nombreArchivo = 'SALDOS-INVERSIONES-INTERES-SUCURSALES';
    this.jasperinteressuc.generaReporteCore();
  }

}
