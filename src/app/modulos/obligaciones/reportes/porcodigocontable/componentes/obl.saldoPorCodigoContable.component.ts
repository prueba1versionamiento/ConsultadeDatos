import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '../../../../../util/componentes/jasper/componentes/jasper.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-saldo-porcodigo-contable',
  templateUrl: 'obl.saldoPorCodigoContable.html',
  standalone: true,
  imports: [SharedModule, JasperModule]
})
export class OblSaldoPorCodigoContableComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('capital', { static: false })
  public jaspercapital: JasperComponent;

  @ViewChild('capitalsuc', { static: false })
  public jaspercapitalsuc: JasperComponent;

  @ViewChild('interes', { static: false })
  public jasperinteres: JasperComponent;

  @ViewChild('interessuc', { static: false })
  public jasperinteressuc: JasperComponent;

  @ViewChild('interesdet', { static: false })
  public jasperDetalleInteres: JasperComponent;

  public lnivel: SelectItem[] = [{ label: '...', value: null }];

  lCuentasContables: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'SALDOSPORCODIGOCONTABLE', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit(): void {
    this.consultarCuentasContablesCarteraNoDiferido();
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
    this.jaspercapital.nombreReporteJasper = '42/saldosPorCodigoContable.jasper';
    this.jaspercapital.nombreArchivo = 'SALDOS-OBLIGACIONES-CAPITAL';
    this.jaspercapital.generaReporteCore();
  }

  public descargarReporteCapitalPorSucursal(): void {
    this.jaspercapitalsuc.parametros.fcalculo = this.fechaToInteger(this.mfiltros.fcalculo);
    this.jaspercapitalsuc.nombreReporteJasper = '42/saldosPorCodigoContableSucursal.jasper';
    this.jaspercapitalsuc.nombreArchivo = 'SALDOS-OBLIGACIONES-CAPITAL-SUCURSALES';
    this.jaspercapitalsuc.generaReporteCore();
  }

  public descargarReporteInteres(): void {
    this.jasperinteres.parametros.fcalculo = this.fechaToInteger(this.mfiltros.fcalculo);
    this.jasperinteres.nombreReporteJasper = '42/saldosInteresPorCodigoContable.jasper';
    this.jasperinteres.nombreArchivo = 'SALDOS-OBLIGACIONES-INTERES';
    this.jasperinteres.generaReporteCore();
  }

  public descargarReporteInteresPorSucursal(): void {
    this.jasperinteressuc.parametros.fcalculo = this.fechaToInteger(this.mfiltros.fcalculo);
    this.jasperinteressuc.nombreReporteJasper = '42/saldosInteresPorCodigoContableSucursal.jasper';
    this.jasperinteressuc.nombreArchivo = 'SALDOS-OBLIGACIONES-INTERES-SUCURSALES';
    this.jasperinteressuc.generaReporteCore();
  }

  public descargarReporteDetalleInteresCuentaContable(): void {

    //Validacion cuenta contable
    if (this.estaVacio(this.mcampos.cuentacontable)) {
      return this.mostrarMensajeError("DEBE SELECCIONAR UNA CUENTA CONTABLE");
    }

    this.jasperDetalleInteres.encerar();
    this.jasperDetalleInteres.nombreReporteJasper = '42/saldosDetalleInteresPorCodigoContable.jasper';
    this.jasperDetalleInteres.nombreArchivo = 'SALDOS-DETALLE-INTERES-CUENTA-CONTABLE';
    this.jasperDetalleInteres.parametros.codigocontable = this.mcampos.cuentacontable;
    this.jasperDetalleInteres.parametros.fcalculo = this.fechaToInteger(this.mfiltros.fcalculo);
    this.jasperDetalleInteres.generaReporteCore();
  }

  consultarCuentasContablesCarteraNoDiferido() {
    const rqConsulta: any = new Object();
    rqConsulta.CODIGOCONSULTA = 'CONSULTACUENTASCONTABLESOBL';
    this.lCuentasContables = [{ label: '...', value: null }];

    this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe({
        next: resp => {
          this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
          if (resp.cod !== 'OK') {
            return;
          }

          if (this.estaVacio(resp.CUENTASCONTABLES)) {
            return;
          }

          this.lCuentasContables = resp.CUENTASCONTABLES
            .map((cuenta: any) => {
              return { label: cuenta.cuentacontable + ' - ' + cuenta.nombre, value: cuenta.cuentacontable };
            });

        },
        error: error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        }
      });
  }

}
