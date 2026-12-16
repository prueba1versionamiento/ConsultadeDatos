import { SelectItem } from 'primeng/api';
import { ImpresionDocumentosCompraComponent } from './../../../reportes/impresiondocumentoscompra/componentes/impresionDocumentosCompra.component';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovProveedorComponent } from '@cima/modulos/proveedores/lov/proveedor/componentes/lov.proveedor.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { NgxMaskPipe } from 'ngx-mask';

@Component({
  selector: 'app-consulta-compras',
  templateUrl: 'consultaCompras.html',
  standalone: true,
  imports: [SharedModule, LovProveedorComponent, ImpresionDocumentosCompraComponent, JasperModule,
    NgxMaskPipe]
})
export class ConsultaComprasComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('lovProveedor', { static: false })
  public lovProveedores: LovProveedorComponent;

  @ViewChild(ImpresionDocumentosCompraComponent, { static: false })
  public consultacompra: ImpresionDocumentosCompraComponent;

  @ViewChild('reporte', { static: false })
  public jasper: JasperComponent;

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];

  public lestado: SelectItem[] = [{ label: '...', value: null }];

  public ltipoelectronica: SelectItem[] = [{ label: '...', value: null }];

  public rangoFingreso: Date[];

  public rangoFcontabilizacion: Date[];

  mostrarComponenteCompra = false;

  constructor(router: Router, appService: AppService, public alertService: AlertService) {
    super(router, appService, 'TadqFactura', 'TADQFACTURA', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultar();
  }

  ngAfterViewInit() {
    this.consultarCatalogos();

    this.ltipoelectronica.push({ label: 'Física', value: false });
    this.ltipoelectronica.push({ label: 'Electrónica', value: true });
  }

  crearNuevo() {

  }

  eliminar() {
    //
  }

  cancelar() {
    super.cancelar();
    this.mostrarComponenteCompra = false;
  }

  public selectRegistro(reg: any) {
    super.selectRegistro(reg);
    this.mostrarComponenteCompra = true;

    setTimeout(() => {
      this.consultacompra.mcampos.cpersona = reg.cpersonaproveedor;
      this.consultacompra.mcampos.ccomprobante = reg.pk.cfacturacompra;
      this.consultacompra.mcampos.numcomprobante = reg.numcomprobante;
      this.consultacompra.mcampos.nproveedor = reg.mdatos.nproveedor;
      this.consultacompra.mcampos.ntipocomprobante = reg.mdatos.ntipocomprobante;

      if (reg.cestatus != 'ING' || !this.editable) {
        this.consultacompra.detalle.habilitaringresodetalle = false;
        this.consultacompra.informacionGeneralComponent.accionesEditar.mostrarEditar = false;
        this.consultacompra.informacionGeneralComponent.editarorg = false;
      } else {
        this.consultacompra.detalle.habilitaringresodetalle = true;
        this.consultacompra.informacionGeneralComponent.accionesEditar.mostrarEditar = true;
      }
      this.consultacompra.mcampos.cfacturacompra = this.registro.pk.cfacturacompra;
      this.consultacompra.mcampos.cpersonaproveedor = this.registro.cpersonaproveedor;
      this.consultacompra.consultarCatalogos();
      this.consultacompra.consultar();
    }, 100);
  }

  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.fingreso desc', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'nproveedor', 'i.pk.cpersona = t.cpersonaproveedor');
    consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.ccompania = t.pk.ccompania and i.pk.csucursal = t.csucursal');
    consulta.addSubquery('TgenAgencia', 'cestablecimiento', 'cestablecimiento', 'i.pk.ccompania = t.pk.ccompania and i.pk.csucursal = t.csucursal and i.pk.cagencia = t.cagencia');
    consulta.addSubquery('TadqEstatus', 'nombre', 'nestado', 'i.pk = t.cestatus');
    consulta.addSubquery('TtrbTipoComprobante', 'nombre', 'ntipocomprobante', 'i.pk = t.ctipocomprobante');

    consulta.cantidad = 30;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
    this.mfiltrosigual.esreembolso = false;
    this.mfiltrosigual.cmodulo = 17;

    if (this.rangoFingreso != null) {
      let fingini = this.fechaToInteger(this.rangoFingreso[0]);
      let fingfin = this.fechaToInteger(this.rangoFingreso[1]);

      if (fingfin != null) {
        this.mfiltrosesp.fingreso = `between to_date(${fingini}, 'YYYYMMDD') and to_date('${fingfin} 235959', 'YYYYMMDD hh24miss')`;
      } else {
        this.mfiltrosesp.fingreso = `>= to_date(${fingini}, 'YYYYMMDD')`;
      }
    } else {
      delete this.mfiltrosesp.fingreso;
    }

    if (this.rangoFcontabilizacion != null) {
      let fcontini = this.fechaToInteger(this.rangoFcontabilizacion[0]);
      let fcontfin = this.fechaToInteger(this.rangoFcontabilizacion[1]);

      if (fcontfin != null) {
        this.mfiltrosesp.fcontabilizacion = `between ${fcontini} and ${fcontfin}`;
      } else {
        this.mfiltrosesp.fcontabilizacion = `>= ${fcontini}`;
      }
    } else {
      delete this.mfiltrosesp.fcontabilizacion;
    }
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
      this.mfiltrosigual.cpersonaproveedor = reg.registro.cpersona;
      this.consultar();
    }
  }

  limpiarFiltroProveedor() {
    delete this.mcampos.nproveedor;
    delete this.mfiltrosigual.cpersonaproveedor;
    this.consultar();
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.pk.csucursal', {}, {});
    consultaSucursal.cantidad = 1000;
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

    const consEstado = super.crearConsulta('TadqEstatus', 'Y', 't.nombre', {}, {});
    consEstado.cantidad = 100;
    this.addConsultaCatalogos('ESTADO', consEstado, this.lestado, super.llenaListaCatalogo, 'pk');

    this.ejecutarConsultaCatalogos();
  }

  public descargarReporte(): void {
    if (this.rangoFingreso == null && this.rangoFcontabilizacion == null && this.estaVacio(this.mfiltrosigual.csucursal) && this.estaVacio(this.mfiltrosigual.cpersonaproveedor) && this.estaVacio(this.mfiltrosigual.cestatus)) {
      this.mostrarMensajeError('FILTROS REQUERIDOS');
      return;
    }
    this.jasper.nombreArchivo = 'REPORTE-FACTURAS';
    this.jasper.nombreReporteJasper = '17/facturas.jasper';

    this.jasper.parametros.csucursalreporte = null;
    if (!this.estaVacio(this.mfiltrosigual.csucursal)) {
      this.jasper.parametros.csucursalreporte = this.mfiltrosigual.csucursal;
    }

    this.jasper.parametros.cpersonaproveedor = null;
    if (!this.estaVacio(this.mfiltrosigual.cpersonaproveedor)) {
      this.jasper.parametros.cpersonaproveedor = this.mfiltrosigual.cpersonaproveedor + "|long";
    }

    this.jasper.parametros.cestado = null;
    if (!this.estaVacio(this.mfiltrosigual.cestatus)) {
      this.jasper.parametros.cestado = this.mfiltrosigual.cestatus;
    }

    this.jasper.parametros.fingresoini = null;
    this.jasper.parametros.fingresofin = null;
    if (this.rangoFingreso != null) {
      this.jasper.parametros.fingresoini = this.fechaToInteger(this.rangoFingreso[0]);
      this.jasper.parametros.fingresofin = this.fechaToInteger(this.rangoFingreso[1]);
    }

    this.jasper.parametros.fcontabilizacionini = null;
    this.jasper.parametros.fcontabilizacionfin = null;
    if (this.rangoFcontabilizacion != null) {
      this.jasper.parametros.fcontabilizacionini = this.fechaToInteger(this.rangoFcontabilizacion[0]);
      this.jasper.parametros.fcontabilizacionfin = this.fechaToInteger(this.rangoFcontabilizacion[1]);
    }

    this.jasper.generaReporteCore();
  }
}
