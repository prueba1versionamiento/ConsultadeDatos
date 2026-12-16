import { SelectItem } from 'primeng/api';
import { ImpresionDocumentosCompraComponent } from '../../../reportes/impresiondocumentoscompra/componentes/impresionDocumentosCompra.component';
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

@Component({
  selector: 'app-consulta-pagos',
  templateUrl: 'consultaPagos.html',
  standalone: true,
  imports: [SharedModule, LovProveedorComponent, ImpresionDocumentosCompraComponent, JasperModule]
})
export class ConsultaPagosComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('lovProveedor', { static: false })
  public lovProveedores: LovProveedorComponent;

  @ViewChild(ImpresionDocumentosCompraComponent, { static: false })
  public consultacompra: ImpresionDocumentosCompraComponent;

  @ViewChild('reporte', { static: false })
  public jasper: JasperComponent;

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];

  public lestado: SelectItem[] = [{ label: '...', value: null }];

  public ltipopago: SelectItem[] = [{ label: '...', value: null }];

  public ltipoanticipo: SelectItem[] = [{ label: '...', value: null }];

  public rangoFingreso: Date[];

  public rangoFpago: Date[];

  mostrarComponenteCompra = false;

  constructor(router: Router, appService: AppService, public alertService: AlertService) {
    super(router, appService, 'TadqPago', 'TADQPAGO', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultar();
  }

  ngAfterViewInit() {
    this.consultarCatalogos();

    this.ltipoanticipo.push({ label: 'Pagos', value: false });
    this.ltipoanticipo.push({ label: 'Anticipos', value: true });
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
      this.consultacompra.mcampos.ccomprobante = reg.cfacturacompra;
      this.consultacompra.mcampos.numcomprobante = reg.mdatos.numcomprobante;
      this.consultacompra.mcampos.nproveedor = reg.mdatos.nproveedor;
      this.consultacompra.mcampos.ntipocomprobante = reg.mdatos.ntipocomprobante;

      this.consultacompra.detalle.habilitaringresodetalle = false;
      this.consultacompra.informacionGeneralComponent.accionesEditar.mostrarEditar = false;
      this.consultacompra.informacionGeneralComponent.editarorg = false;
      this.consultacompra.mcampos.cfacturacompra = this.registro.cfacturacompra;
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
    consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', '(i.pk.ccompania, i.pk.csucursal) = (select f.pk.ccompania, f.csucursal from TadqFactura f where f.pk.cfacturacompra=t.cfacturacompra and f.pk.ccompania=t.ccompania)');
    consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursalorden', '(i.pk.ccompania, i.pk.csucursal) = (select f.pk.ccompania, f.csucursal from TadqOrdenCompra f where f.pk.cordencompra=t.cordencompra and f.pk.ccompania=t.ccompania)');
    consulta.addSubquery('TgenAgencia', 'cestablecimiento', 'cestablecimiento', '(i.pk.ccompania, i.pk.csucursal, i.pk.cagencia) = (select f.pk.ccompania, f.csucursal, f.cagencia from TadqFactura f where f.pk.cfacturacompra=t.cfacturacompra and f.pk.ccompania=t.ccompania)');
    consulta.addSubquery('TadqEstadoPago', 'nombre', 'nestado', 'i.pk = t.cestadopago');
    consulta.addSubquery('TadqTipoPago', 'nombre', 'ntipopago', 'i.pk = t.ctipopago');
    consulta.addSubquery('TtrbTipoComprobante', 'nombre', 'ntipocomprobante', 'i.pk = (select f.ctipocomprobante from TadqFactura f where f.pk.cfacturacompra=t.cfacturacompra and f.pk.ccompania=t.ccompania)');
    consulta.addSubquery('TadqFactura', 'numcomprobante', 'numcomprobante', 'i.pk.cfacturacompra = t.cfacturacompra and i.pk.ccompania = t.ccompania');

    consulta.cantidad = 30;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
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

    if (this.rangoFpago != null) {
      let fcontini = this.fechaToInteger(this.rangoFpago[0]);
      let fcontfin = this.fechaToInteger(this.rangoFpago[1]);

      if (fcontfin != null) {
        this.mfiltrosesp.fpago = `between to_date(${fcontini}, 'YYYYMMDD') and to_date(${fcontfin}, 'YYYYMMDD')`;
      } else {
        this.mfiltrosesp.fpago = `>= to_date(${fcontini}, 'YYYYMMDD')`;
      }
    } else {
      delete this.mfiltrosesp.fpago;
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

    const consEstado = super.crearConsulta('TadqEstadoPago', 'Y', 't.nombre', {}, {});
    consEstado.cantidad = 100;
    this.addConsultaCatalogos('ESTADO', consEstado, this.lestado, super.llenaListaCatalogo, 'pk');

    const consTipo = super.crearConsulta('TadqTipoPago', 'Y', 't.nombre', {}, {});
    consTipo.cantidad = 100;
    this.addConsultaCatalogos('TIPOPAGO', consTipo, this.ltipopago, super.llenaListaCatalogo, 'pk');

    this.ejecutarConsultaCatalogos();
  }

  public descargarReporte(): void {
    if (this.rangoFingreso == null && this.rangoFpago == null && this.estaVacio(this.mfiltrosigual.csucursal) && this.estaVacio(this.mfiltrosigual.cpersonaproveedor) && this.estaVacio(this.mfiltrosigual.cestadopago) && this.estaVacio(this.mfiltrosigual.esanticipo)) {
      this.mostrarMensajeError('FILTROS REQUERIDOS');
      return;
    }
    this.jasper.nombreArchivo = 'REPORTE-PAGOS';
    this.jasper.nombreReporteJasper = '17/pagos.jasper';

    this.jasper.parametros.csucursalreporte = null;
    if (!this.estaVacio(this.mfiltrosigual.csucursal)) {
      this.jasper.parametros.csucursalreporte = this.mfiltrosigual.csucursal + "|int";
    }

    this.jasper.parametros.cpersonaproveedor = null;
    if (!this.estaVacio(this.mfiltrosigual.cpersonaproveedor)) {
      this.jasper.parametros.cpersonaproveedor = this.mfiltrosigual.cpersonaproveedor + "|long";
    }

    this.jasper.parametros.cestado = null;
    if (!this.estaVacio(this.mfiltrosigual.cestadopago)) {
      this.jasper.parametros.cestado = this.mfiltrosigual.cestadopago;
    }

    this.jasper.parametros.esanticipo = null;
    if (!this.estaVacio(this.mfiltrosigual.esanticipo)) {
      if (this.mfiltrosigual.esanticipo) {
        this.jasper.parametros.esanticipo = 1;
      } else {
        this.jasper.parametros.esanticipo = 0;
      }
    }

    this.jasper.parametros.fingresoini = null;
    this.jasper.parametros.fingresofin = null;
    if (this.rangoFingreso != null) {
      this.jasper.parametros.fingresoini = this.fechaToInteger(this.rangoFingreso[0]) + "|int";
      this.jasper.parametros.fingresofin = this.fechaToInteger(this.rangoFingreso[1]);
    }

    this.jasper.parametros.fpagoini = null;
    this.jasper.parametros.fpagofin = null;
    if (this.rangoFpago != null) {
      this.jasper.parametros.fpagoini = this.fechaToInteger(this.rangoFpago[0]) + "|int";
      this.jasper.parametros.fpagofin = this.fechaToInteger(this.rangoFpago[1]);
    }

    this.jasper.generaReporteCore();
  }
}
