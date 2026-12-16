import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '../../../../../../util/componentes/jasper/componentes/jasper.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-saldo-porcodigo-contable',
  templateUrl: 'saldoPorCodigoContable.html',
  standalone: true,
  imports: [SharedModule, JasperModule],
})
export class SaldoPorCodigoContableComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('capital', { static: false })
  public jaspercapital: JasperComponent;

  @ViewChild('capitalsuc', { static: false })
  public jaspercapitalsuc: JasperComponent;

  @ViewChild('interes', { static: false })
  public jasperinteres: JasperComponent;

  @ViewChild('interessuc', { static: false })
  public jasperinteressuc: JasperComponent;

  @ViewChild('interesdif', { static: false })
  public jasperinteresdif: JasperComponent;

  @ViewChild('interesdifsuc', { static: false })
  public jasperinteressucdif: JasperComponent;

  @ViewChild('pagaresuc', { static: false })
  public jasperpagaresuc: JasperComponent;

  @ViewChild('interesdifdet', { static: false })
  public jasperDetalleInteresDif: JasperComponent;

  @ViewChild('interesdet', { static: false })
  public jasperDetalleInteres: JasperComponent;

  public lnivel: SelectItem[] = [{ label: '...', value: null }];

  lCuentasContablesDif: SelectItem[] = [{ label: '...', value: null }];
  lCuentasContablesNoDif: SelectItem[] = [{ label: '...', value: null }];


  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'SALDOSPORCODIGOCONTABLE', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit(): void {
    this.consultarCuentasContablesCarteraDiferido();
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
    this.jaspercapital.nombreReporteJasper = '7/saldosPorCodigoContable.jasper';
    this.jaspercapital.nombreArchivo = 'SALDOS-CAPITAL';

    // Agregar parametros
    // this.jasper.parametros.cusuario = this.appService.dtoServicios.mradicacion.cusuario;
    this.jaspercapital.generaReporteCore();
  }

  public descargarReporteCapitalPorSucursal(): void {
    this.jaspercapitalsuc.parametros.fcalculo = this.fechaToInteger(this.mfiltros.fcalculo);
    this.jaspercapitalsuc.nombreReporteJasper = '7/saldosPorCodigoContableSucursal.jasper';
    this.jaspercapitalsuc.nombreArchivo = 'SALDOS-CAPITAL-SUCURSALES';
    this.jaspercapitalsuc.generaReporteCore();
  }

  public descargarReportePagarePorSucursal() {
    this.jasperpagaresuc.parametros.fcalculo = this.fechaToInteger(this.mfiltros.fcalculo);
    this.jasperpagaresuc.nombreReporteJasper = '7/saldosPagarePorSucursal.jasper';
    this.jasperpagaresuc.nombreArchivo = 'SALDOS-PAGARE-SUCURSALES';
    this.jasperpagaresuc.generaReporteCore();
  }

  public descargarReporteInteres(): void {
    this.jasperinteres.parametros.fcalculo = this.fechaToInteger(this.mfiltros.fcalculo);
    this.jasperinteres.nombreReporteJasper = '7/saldosInteresPorCodigoContable.jasper';
    this.jasperinteres.nombreArchivo = 'SALDOS-INTERES';
    this.jasperinteres.generaReporteCore();
  }

  public descargarReporteInteresPorSucursal(): void {
    this.jasperinteressuc.parametros.fcalculo = this.fechaToInteger(this.mfiltros.fcalculo);
    this.jasperinteressuc.nombreReporteJasper = '7/saldosInteresPorCodigoContableSucursal.jasper';
    this.jasperinteressuc.nombreArchivo = 'SALDOS-INTERES-SUCURSALES';
    this.jasperinteressuc.generaReporteCore();
  }

  public descargarReporteInteresDiferido(): void {
    this.jasperinteresdif.parametros.fcalculo = this.fechaToInteger(this.mfiltros.fcalculo);
    this.jasperinteresdif.nombreReporteJasper = '7/saldosInteresDiferidoPorCodigoContable.jasper';
    this.jasperinteresdif.nombreArchivo = 'SALDOS-INTERES-DIFERIDO';
    this.jasperinteresdif.generaReporteCore();
  }

  public descargarReporteInteresDiferidoPorSucursal(): void {
    this.jasperinteressucdif.parametros.fcalculo = this.fechaToInteger(this.mfiltros.fcalculo);
    this.jasperinteressucdif.nombreReporteJasper = '7/saldosInteresDiferidoPorCodigoContableSucursal.jasper';
    this.jasperinteressucdif.nombreArchivo = 'SALDOS-INTERES-SUCURSALES';
    this.jasperinteressucdif.generaReporteCore();
  }

  public descargarReporteDetalleInteresDiferidoCuentaContable(): void {

    //Validacion cuenta contable
    if (this.estaVacio(this.mcampos.cuentacontabledif)) {
      return this.mostrarMensajeError("DEBE SELECCIONAR UNA CUENTA CONTABLE");
    }

    this.jasperDetalleInteresDif.encerar();
    this.jasperDetalleInteresDif.nombreReporteJasper = '7/saldosDetalleInteresDiferidoPorCodigoContable.jasper';
    this.jasperDetalleInteresDif.nombreArchivo = 'SALDOS-DETALLE-INTERES-CUENTA-CONTABLE';
    this.jasperDetalleInteresDif.parametros.codigocontable = this.mcampos.cuentacontabledif;
    this.jasperDetalleInteresDif.parametros.fcalculo = this.fechaToInteger(this.mfiltros.fcalculo);
    this.jasperDetalleInteresDif.generaReporteCore();
  }

  public descargarReporteDetalleInteresCuentaContable(): void {

    //Validacion cuenta contable
    if (this.estaVacio(this.mcampos.cuentacontable)) {
      return this.mostrarMensajeError("DEBE SELECCIONAR UNA CUENTA CONTABLE");
    }

    this.jasperDetalleInteres.encerar();
    this.jasperDetalleInteres.nombreReporteJasper = '7/saldosDetalleInteresPorCodigoContable.jasper';
    this.jasperDetalleInteres.nombreArchivo = 'SALDOS-DETALLE-INTERES-CUENTA-CONTABLE';
    this.jasperDetalleInteres.parametros.codigocontable = this.mcampos.cuentacontable;
    this.jasperDetalleInteres.parametros.fcalculo = this.fechaToInteger(this.mfiltros.fcalculo);
    this.jasperDetalleInteres.generaReporteCore();
  }

  consultarCuentasContablesCarteraDiferido() {
    const rqConsulta: any = new Object();
    rqConsulta.CODIGOCONSULTA = 'CONSULTACUENTASCONTABLESCART';
    rqConsulta.esdiferido = true;
    this.lCuentasContablesDif = [{ label: '...', value: null }];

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

          this.lCuentasContablesDif = resp.CUENTASCONTABLES
            .map((cuenta: any) => {
              return { label: cuenta.cuentacontable + ' - ' + cuenta.nombre, value: cuenta.cuentacontable };
            });
        },
        error: error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        }
      });
  }

  consultarCuentasContablesCarteraNoDiferido() {
    const rqConsulta: any = new Object();
    rqConsulta.CODIGOCONSULTA = 'CONSULTACUENTASCONTABLESCART';
    rqConsulta.esdiferido = false;
    this.lCuentasContablesNoDif = [{ label: '...', value: null }];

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

          this.lCuentasContablesNoDif = resp.CUENTASCONTABLES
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
