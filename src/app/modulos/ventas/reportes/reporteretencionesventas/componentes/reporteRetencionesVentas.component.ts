import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ConfirmationService, SelectItem } from 'primeng/api';
import { LovProveedorComponent } from '@cima/modulos/proveedores/lov/proveedor/componentes/lov.proveedor.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { SelectButtonModule } from 'primeng/selectbutton';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';


@Component({
  selector: 'app-reporte-retenciones-ventas',
  templateUrl: 'reporteRetencionesVentas.html',
  standalone: true,
  imports: [SharedModule, SelectButtonModule, JasperModule]

})
export class ReporteRetencionesVentasComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('lovProveedor', { static: false })
  public lovProveedores: LovProveedorComponent;

  @ViewChild('reporteventas', { static: true })
  public jasperventas: JasperComponent;

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];

  public rangoFcontabilizacion: Date[];

  public ltiporetencion: SelectItem[] = [{ label: '...', value: null }];

  public lestadosri: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
    super(router, appService, 'ABSTRACT', 'ABSTRACT', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);

    this.mcampos.ctiporetencion = 4;
  }

  ngAfterViewInit() {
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
    if (this.rangoFcontabilizacion == null) {
      this.mostrarMensajeError('FECHA DE CONTAILIZACIÓN REQUERIDA');
      return;
    }
    super.consultar();
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);

  }

  grabar(): void {
    // 
  }

  public postCommit(resp: any) {
    //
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
    consultaSucursal.cantidad = 100;
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

    const consTipoImp = super.crearConsulta('TtrbTipoImpuesto', 'Y', 't.nombre', null, { 'pk': `in(4,5)` });
    consTipoImp.cantidad = 10;
    this.addConsultaCatalogos('TIPOIMPUESTO', consTipoImp, this.ltiporetencion, super.llenaListaCatalogo, 'pk', null, false);

    const consEstadosri = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, { 'pk.ccatalogo': '9371' });
    consEstadosri.cantidad = 10;
    this.addConsultaCatalogos('ESTADOSRI', consEstadosri, this.lestadosri, super.llenaListaCatalogo, 'pk.cdetalle', null);

    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos(resp) {
    const ltiporetencionaux = [...this.ltiporetencion];
    this.ltiporetencion = ltiporetencionaux;
  }

  descargarReporteVentas(): void {
    this.jasperventas.nombreReporteJasper = '15/reporte_retenciones.jasper';

    // if (this.mcampos.ctiporetencion == 4) {
    //   this.jasperventas.nombreArchivo = 'REPORTE_RETENCION_RENTA_COMPRAS';
    // } else {
    //   this.jasperventas.nombreArchivo = 'REPORTE_RETENCION_IVA_COMPRAS';
    // }

    this.jasperventas.agregarparametrosgenerales();
    this.jasperventas.agregarParametrosCore();

    this.jasperventas.parametros.ctiporetencion = null;
    if (!this.estaVacio(this.mcampos.ctiporetencion)) {
      this.jasperventas.parametros.ctiporetencion = this.mcampos.ctiporetencion + "|int";
    }

    this.jasperventas.parametros.csucursalreporte = null;
    if (!this.estaVacio(this.mcampos.csucursal)) {
      this.jasperventas.parametros.csucursalreporte = this.mcampos.csucursal + "|int";
    }

    this.jasperventas.parametros.cpersonaproveedor = null;
    if (!this.estaVacio(this.mcampos.cpersonaproveedor)) {
      this.jasperventas.parametros.cpersonaproveedor = this.mcampos.cpersonaproveedor + "|long";
    }

    this.jasperventas.parametros.cestadosricdet = null;
    if (!this.estaVacio(this.mcampos.cestadosricdet)) {
      this.jasperventas.parametros.cestadosricdet = this.mcampos.cestadosricdet;
    }

    this.jasperventas.parametros.fcontabilizacionini = null;
    this.jasperventas.parametros.fcontabilizacionfin = null;
    if (this.rangoFcontabilizacion != null) {
      this.jasperventas.parametros.fcontabilizacionini = this.fechaToInteger(this.rangoFcontabilizacion[0]) + "|int";
      this.jasperventas.parametros.fcontabilizacionfin = this.fechaToInteger(this.rangoFcontabilizacion[1]);
    }

    this.jasperventas.generaReporteCore();
  }


}
