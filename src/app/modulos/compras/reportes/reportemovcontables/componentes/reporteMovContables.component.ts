import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ConfirmationService, SelectItem } from 'primeng/api';
import { LovProveedorComponent } from '@cima/modulos/proveedores/lov/proveedor/componentes/lov.proveedor.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovCuentasContablesComponent } from '@cima/modulos/contabilidad/lov/cuentascontables/componentes/lov.cuentasContables.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { SelectButtonModule } from 'primeng/selectbutton';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-reporte-movcontables',
  templateUrl: 'reporteMovContables.html',
  standalone: true,
  imports: [SharedModule, SelectButtonModule, LovCuentasContablesComponent, JasperModule]
})
export class ReporteMovContablesComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('lovProveedor', { static: false })
  public lovProveedores: LovProveedorComponent;

  @ViewChild('reporte', { static: true })
  public jasper: JasperComponent;

  @ViewChild('reportefact', { static: true })
  public jasperfact: JasperComponent;

  @ViewChild('reporteorden', { static: true })
  public jasperorden: JasperComponent;

  @ViewChild('reportecxp', { static: true })
  public jaspercxp: JasperComponent;

  @ViewChild('reportecxc', { static: true })
  public jaspercxc: JasperComponent;

  @ViewChild('lovctacontable', { static: false })
  private lovctacontable: LovCuentasContablesComponent;

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];

  public ltipocomprobante: SelectItem[] = [];

  public ltipocomprobanteseleccionados = [];

  public ltipopago: SelectItem[] = [];

  public ltipopagoseleccionado = [];

  public lestadosri: SelectItem[] = [];

  public lestadosriseleccionado = [];

  private escxc = false;

  constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
    super(router, appService, 'TadqMovimiento', 'TADQMOVIMIENTO', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
    this.ltipocomprobante.push({ label: 'Ordenes de compra', value: 'O' });
    this.ltipocomprobante.push({ label: 'Compras', value: 'C' });

    this.ltipopago.push({ label: 'Anticipos', value: 'A' });
    this.ltipopago.push({ label: 'Pagos', value: 'P' });

    this.lestadosri.push({ label: 'Autorizado', value: 'A' });
    this.lestadosri.push({ label: 'Pendiente', value: 'P' });

    this.consultarCatalogos();
  }

  crearNuevo() {

  }

  crearNuevaFactura() {
    //
  }

  actualizar() {
    //
  }

  eliminar() {
    //
  }

  cancelar() {
    //
  }

  public selectRegistro(reg: any) {
  }

  consultar() {

  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);

  }

  grabar(): void {
    if (this.escxc) {
      this.rqMantenimiento.fejecucion = this.fechaToInteger(this.mcampos.finicxc);
    } else {
      this.rqMantenimiento.fejecucion = this.fechaToInteger(this.mcampos.finicxp);
    }

    super.grabar();
  }

  public postCommit(resp: any) {
    if (resp.cod === 'OK') {
      this.limpiarMensajes();
      if (this.escxc) {
        this.descargarReporteCxc();
      } else {
        this.descargarReporteCxp();
      }
    }
  }

  mostrarLovProveedor(): void {
    this.lovProveedores.showDialog();
  }

  fijarLovProveedorSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.nproveedor = reg.registro.nombre;
      this.mcampos.cpersonaproveedor = reg.registro.cpersona;
      this.consultar();
    }
  }

  limpiarFiltroProveedor() {
    delete this.mcampos.nproveedor;
    delete this.mcampos.cpersonaproveedor;
    this.consultar();
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.pk.csucursal', {}, {});
    consultaSucursal.cantidad = 1000;
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos(resp) {

  }

  mostrarLovCtaContable(): void {
    this.lovctacontable.mfiltros.movimiento = true;
    this.lovctacontable.consultar();
    this.lovctacontable.showDialog();
  }

  fijarLovCtaContable(reg: any): void {
    this.mcampos.ccuentacontable = reg.registro.pk.ccuenta;
    this.mcampos.ncuentacontable = reg.registro.nombre;
  }

  descargarReporte(): void {
    this.jasper.nombreReporteJasper = '17/reporte_movimientos.jasper';

    this.jasper.nombreArchivo = 'REPORTE_MOVIMIENTOS_CONTABLES';
    this.jasper.agregarparametrosgenerales();
    this.jasper.agregarParametrosCore();

    this.jasper.parametros.fcontableini = this.fechaToInteger(this.mcampos.finimov) + "|int";
    this.jasper.parametros.fcontablefin = this.fechaToInteger(this.mcampos.ffinmov);

    if (!this.estaVacio(this.mcampos.csucursal)) {
      this.jasper.parametros.csucursalreporte = this.mcampos.csucursal + "|int";
    }

    if (!this.estaVacio(this.mcampos.ccuentacontable)) {
      this.jasper.parametros.ccuentacontable = this.mcampos.ccuentacontable;
    }

    this.jasper.generaReporteCore();
  }

  descargarReporteFactura(): void {
    this.jasperfact.nombreReporteJasper = '17/reporte_movimientos_factura.jasper';

    this.jasperfact.nombreArchivo = 'REPORTE_MOVIMIENTOS_CONTABLES_FACTURA';
    this.jasperfact.agregarparametrosgenerales();
    this.jasperfact.agregarParametrosCore();

    this.jasperfact.parametros.fcontableini = this.fechaToInteger(this.mcampos.finifact) + "|int";
    this.jasperfact.parametros.fcontablefin = this.fechaToInteger(this.mcampos.ffinfact);

    if (!this.estaVacio(this.mcampos.csucursalfact)) {
      this.jasperfact.parametros.csucursalreporte = this.mcampos.csucursalfact + "|int";
    }

    this.jasperfact.generaReporteCore();
  }

  descargarReporteOrden(): void {
    this.jasperorden.nombreReporteJasper = '17/reporte_movimientos_orden.jasper';

    this.jasperorden.nombreArchivo = 'REPORTE_MOVIMIENTOS_CONTABLES_ORDEN';
    this.jasperorden.agregarparametrosgenerales();
    this.jasperorden.agregarParametrosCore();

    this.jasperorden.parametros.fcontableini = this.fechaToInteger(this.mcampos.finiorden) + "|int";
    this.jasperorden.parametros.fcontablefin = this.fechaToInteger(this.mcampos.ffinorden);

    if (!this.estaVacio(this.mcampos.csucursalorden)) {
      this.jasperorden.parametros.csucursalreporte = this.mcampos.csucursalorden + "|int";
    }

    this.jasperorden.generaReporteCore();
  }

  generaReporteCxp() {
    this.escxc = false;
    this.grabar();
  }

  generaReporteCxc() {
    this.escxc = true;
    this.grabar();
  }

  descargarReporteCxp(): void {
    this.jaspercxp.nombreReporteJasper = '17/reporte_saldos_cxp.jasper';

    this.jaspercxp.nombreArchivo = 'REPORTE_SALDOS_CXP';
    this.jaspercxp.agregarparametrosgenerales();
    this.jaspercxp.agregarParametrosCore();

    this.jaspercxp.parametros.fcontableini = this.fechaToInteger(this.mcampos.finicxp) + "|int";
    this.jaspercxp.parametros.fcontablefin = this.fechaToInteger(this.mcampos.ffincxp);

    if (!this.estaVacio(this.mcampos.csucursalcxp)) {
      this.jaspercxp.parametros.csucursalreporte = this.mcampos.csucursalcxp + "|int";
    }

    this.jaspercxp.generaReporteCore();
  }

  descargarReporteCxc(): void {
    this.jaspercxc.nombreReporteJasper = '17/reporte_saldos_cxc.jasper';

    this.jaspercxc.nombreArchivo = 'REPORTE_SALDOS_CXC';
    this.jaspercxc.agregarparametrosgenerales();
    this.jaspercxc.agregarParametrosCore();

    this.jaspercxc.parametros.fcontableini = this.fechaToInteger(this.mcampos.finicxc) + "|int";
    this.jaspercxc.parametros.fcontablefin = this.fechaToInteger(this.mcampos.ffincxc);

    if (!this.estaVacio(this.mcampos.csucursalcxc)) {
      this.jaspercxc.parametros.csucursalreporte = this.mcampos.csucursalcxc + "|int";
    }

    this.jaspercxc.generaReporteCore();
  }
}
