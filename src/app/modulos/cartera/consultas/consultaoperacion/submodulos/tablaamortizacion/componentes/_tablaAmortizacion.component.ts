import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '../../../../../../../util/componentes/jasper/componentes/jasper.component';
import { environment } from 'src/environments/environment';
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

  @ViewChild('tblamort', { static: false })
  public tblamort: JasperComponent;

  @ViewChild('tblamortaliviofin', { static: false })
  public tblamortaliviofin: JasperComponent;

  @ViewChild('tblamortcobrado', { static: false })
  public tblamortcobrado: JasperComponent;

  @ViewChild('tblapagopendiente', { static: false })
  public tblapagopendiente: JasperComponent;

  @ViewChild('tblapagorealizado', { static: false })
  public tblapagorealizado: JasperComponent;

  @ViewChild('solicitudaliviofinan', { static: false })
  public solicitudaliviofinan: JasperComponent;

  @Input()
  public mostrarTablaReal = true;

  @Input()
  public mostrarTablaAlivioFin = false;

  @Input()
  public mostrarTablaPagos = true;

  public mtotales: any = {};
  public diasvencidos;
  public datosReporteAlivioFinanciero: any = {};

  mostrarColumnaAHP: boolean = false;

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
    if (this.mfiltrosigual.coperacion === 0 || this.mfiltrosigual.coperacion === undefined) {
      this.mostrarMensajeError('OPERACIÓN REQUERIDA');
      return;
    }
    this.rqConsulta.coperacion = this.mfiltrosigual.coperacion;
    this.rqConsulta.mdatos.CODIGOCONSULTA = 'CONSULTATABLAPAGOSCARTERA';
    super.consultar();
  }

  public consultarAnterior() {
    if (this.mfiltrosigual.coperacion === 0 || this.mfiltrosigual.coperacion === undefined) {
      this.mostrarMensajeError('OPERACIÓN REQUERIDA');
      return;
    }
    super.consultarAnterior();
  }

  public consultarSiguiente() {
    if (this.mfiltrosigual.coperacion === 0 || this.mfiltrosigual.coperacion === undefined) {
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
    this.diasvencidos = resp.DIASVENCIDO;
    this.mostrarColumnaAHP = false;
    for (var i in resp['TABLA']) {
      if (resp['TABLA'][i]['ahpro'] !== undefined) {
        this.mostrarColumnaAHP = true
      }
    }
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

  descargarReporteTablaAmort(): void {
    this.tblamort.nombreReporteJasper = '7/tablaamortizacion.jasper';
    this.tblamort.nombreArchivo = 'TABLA_AMORTIZACION_' + this.mfiltrosigual.coperacion;

    // Agregar parametros
    this.tblamort.parametros.coperacion = this.mfiltrosigual.coperacion;
    this.tblamort.parametros.sucursal = this.appService.dtoServicios.mradicacion.nsucursal;
    this.tblamort.parametros.oficina = this.appService.dtoServicios.mradicacion.nagencia;

    this.tblamort.generaReporteCore();
  }



  descargarReporteTablaAmortAlivioFinanciero(): void {
    this.crearDtoConsulta();
  }

  organizarInformacion() {
    this.lregistros.forEach(element => {
      element.fvencimiento = this.parseDateFormat(element.fven)
    });
  }



  public crearDtoConsulta() {
    const rqConsulta: any = new Object();
    rqConsulta.CODIGOCONSULTA = 'CONSULTADATOSALIVIOFINANCIERO';
    rqConsulta.coperacion = this.mcampos.coperacion;

    this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe({
        next: resp => {
          this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
          if (resp.cod !== 'OK') {
            return;
          } else {
            this.datosReporteAlivioFinanciero = resp.ALIVIOFINANCIERO
            this.ejecutarReporteAlivioFinanciero();
          }
        },
        error: error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        }
      });
  }


  ejecutarReporteAlivioFinanciero() {
    this.organizarInformacion();
    this.tblamortaliviofin.nombreReporteJasper = '7/tablaamortizacionaliviofinanciero.jasper';
    this.tblamortaliviofin.nombreArchivo = 'TABLA_AMORTIZACION_ALIVIO_FIN_' + this.mfiltrosigual.coperacion;

    // Agregar parametros
    this.tblamortaliviofin.parametros.coperacion = this.mfiltrosigual.coperacion;
    this.tblamortaliviofin.parametros.sucursal = this.appService.dtoServicios.mradicacion.nsucursal;
    this.tblamortaliviofin.parametros.oficina = this.appService.dtoServicios.mradicacion.nagencia;

    const itemregistros = {};
    itemregistros['REG'] = { 'ldsourcedetail': this.lregistros };
    itemregistros['SUM'] = { 'ldsourcedetail': [this.mtotales] };
    itemregistros['HEAD'] = { 'ldsourcedetail': this.datosReporteAlivioFinanciero };
    itemregistros['PIE'] = { 'ldsourcedetail': this.datosReporteAlivioFinanciero };

    const ldatasource = [];
    ldatasource.push(itemregistros);

    this.tblamortaliviofin.parametros.ldsourcedetail = ldatasource;
    this.tblamortaliviofin.generaReporteCore();
  }


  descargarSolicitudAlivioFinanciero(): void {
    this.solicitudaliviofinan.nombreReporteJasper = '7/solicitud_alivio_financiero.jasper';
    this.solicitudaliviofinan.nombreArchivo = 'SOLICITUD_DIFERIMIENTO_F_' + this.mcampos.coperacion;

    // Agregar parametros
    this.solicitudaliviofinan.parametros.coperacion = this.mcampos.coperacion;
    this.solicitudaliviofinan.parametros.sucursal = this.appService.dtoServicios.mradicacion.nsucursal;
    this.solicitudaliviofinan.parametros.oficina = this.appService.dtoServicios.mradicacion.nagencia;
    this.solicitudaliviofinan.parametros.compania = this.appService.dtoServicios.mradicacion.ccompania;
    this.solicitudaliviofinan.parametros.nmeses = this.mcampos.nmeses;

    this.solicitudaliviofinan.generaReporteCore();
  }




  descargarReporteTablaAmortCobrado(): void {
    this.tblamortcobrado.nombreReporteJasper = '7/tablaamortizacion_cobrado.jasper';
    this.tblamortcobrado.nombreArchivo = 'TABLA_AMORTIZACION_COBRADO_' + this.mfiltrosigual.coperacion;

    // Agregar parametros
    this.tblamortcobrado.parametros.coperacion = this.mfiltrosigual.coperacion;
    this.tblamortcobrado.parametros.sucursal = this.appService.dtoServicios.mradicacion.nsucursal;
    this.tblamortcobrado.parametros.oficina = this.appService.dtoServicios.mradicacion.nagencia;

    this.tblamortcobrado.generaReporteCore();
  }

  descargarReporteTablaPagoPendiente(): void {
    this.tblapagopendiente.nombreReporteJasper = '7/tablaamortizacion_pendiente.jasper';
    this.tblapagopendiente.nombreArchivo = 'TABLA_PAGOS_PENDIENTE_' + this.mfiltrosigual.coperacion;

    // Agregar parametros
    this.tblapagopendiente.parametros.coperacion = this.mfiltrosigual.coperacion;
    this.tblapagopendiente.parametros.sucursal = this.appService.dtoServicios.mradicacion.nsucursal;
    this.tblapagopendiente.parametros.oficina = this.appService.dtoServicios.mradicacion.nagencia;

    this.tblapagopendiente.generaReporteCore();
  }

  descargarReporteTablaPagoRealizado(): void {
    this.tblapagorealizado.nombreReporteJasper = '7/tablaamortizacion_realizado.jasper';
    this.tblapagorealizado.nombreArchivo = 'TABLA_PAGOS_REALIZADO_' + this.mfiltrosigual.coperacion;

    // Agregar parametros
    this.tblapagorealizado.parametros.coperacion = this.mfiltrosigual.coperacion;
    this.tblapagorealizado.parametros.sucursal = this.appService.dtoServicios.mradicacion.nsucursal;
    this.tblapagorealizado.parametros.oficina = this.appService.dtoServicios.mradicacion.nagencia;

    this.tblapagorealizado.generaReporteCore();
  }


  parseDateFormat(dateString: string): string {
    if (!this.estaVacio(dateString)) {
      const [day, month, year] = dateString.split('-');
      return `${year}-${month}-${day}`;
    }
  }

}
