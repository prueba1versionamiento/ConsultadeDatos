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
  selector: 'app-saldo-plazo-porcodigo-contable',
  templateUrl: 'saldoPlazoPorCodigoContable.html',
  standalone: true,
  imports: [SharedModule, JasperModule],
})
export class SaldoPlazoPorCodigoContableComponent extends BaseComponent implements OnInit {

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
    this.jaspercapital.nombreReporteJasper = '6/saldosPorCodigoContable.jasper';
    this.jaspercapital.nombreArchivo = 'SALDOS-POLIZAS-CAPITAL';
    this.jaspercapital.generaReporteCore();
  }

  public descargarReporteCapitalPorSucursal(): void {
    this.jaspercapitalsuc.parametros.fcalculo = this.fechaToInteger(this.mfiltros.fcalculo);
    this.jaspercapitalsuc.nombreReporteJasper = '6/saldosPorCodigoContableSucursal.jasper';
    this.jaspercapitalsuc.nombreArchivo = 'SALDOS-POLIZAS-CAPITAL-SUCURSALES';
    this.jaspercapitalsuc.parametros.csucursalope = this.appService.dtoServicios.mradicacion.csucursal;
    this.jaspercapitalsuc.parametros.cagenciaope = this.appService.dtoServicios.mradicacion.cagencia;
    this.jaspercapitalsuc.generaReporteCore();
  }

  public descargarReporteInteres(): void {
    this.jasperinteres.parametros.fcalculo = this.fechaToInteger(this.mfiltros.fcalculo);
    this.jasperinteres.nombreReporteJasper = '6/saldosInteresPorCodigoContable.jasper';
    this.jasperinteres.nombreArchivo = 'SALDOS-POLIZAS-INTERES';
    this.jasperinteres.generaReporteCore();
  }

  public descargarReporteInteresPorSucursal(): void {
    this.jasperinteressuc.parametros.fcalculo = this.fechaToInteger(this.mfiltros.fcalculo);
    this.jasperinteressuc.nombreReporteJasper = '6/saldosInteresPorCodigoContableSucursal.jasper';
    this.jasperinteressuc.nombreArchivo = 'SALDOS-POLIZAS-INTERES-SUCURSALES';
    this.jasperinteressuc.parametros.csucursalope = this.appService.dtoServicios.mradicacion.csucursal;
    this.jasperinteressuc.parametros.cagenciaope = this.appService.dtoServicios.mradicacion.cagencia;
    this.jasperinteressuc.generaReporteCore();
  }

}
