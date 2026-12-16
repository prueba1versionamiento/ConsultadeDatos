import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ConfirmationService, SelectItem } from 'primeng/api';
import { LovProveedorComponent } from '@cima/modulos/proveedores/lov/proveedor/componentes/lov.proveedor.component';
import { IngresoCompraReembolsoComponent } from '../../ingresocomprareembolso/componentes/_ingresoCompraReembolso.component';
import { IngresoCompraReembolsoXmlComponent } from '../../ingresocomprareembolsoxml/componentes/_ingresoCompraReembolsoXml.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-facturas-reembolso',
  templateUrl: 'facturasReembolso.html',
  standalone: true,
  imports: [SharedModule, LovProveedorComponent, IngresoCompraReembolsoComponent, IngresoCompraReembolsoXmlComponent]
})
export class FacturasReembolsoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('lovProveedor', { static: false })
  public lovProveedores: LovProveedorComponent;

  @ViewChild(IngresoCompraReembolsoComponent, { static: false })
  public ingresocompra: IngresoCompraReembolsoComponent;

  @ViewChild(IngresoCompraReembolsoXmlComponent, { static: false })
  public ingresocompraxml: IngresoCompraReembolsoXmlComponent;

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];

  public lestado: SelectItem[] = [{ label: '...', value: null }];

  public ltipoelectronica: SelectItem[] = [{ label: '...', value: null }];

  mostrarComponenteCompra = false;

  mostrarComponenteCompraXml = false;

  esElectronico = false;

  mostrarDialogoCompraFisica = false;

  mostrarDialogoCompraxml = false;

  constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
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

  crearNuevaFactura(pesElectronico) {
    this.esElectronico = pesElectronico;
    // this.mostrarDialogoCompraxml = false;
    // this.mostrarDialogoCompraFisica = false;

    if (this.esElectronico) {
      this.mostrarComponenteCompraXml = true;
      setTimeout(() => {
        this.mostrarDialogoCompraxml = true;
        setTimeout(() => {
          this.limpiarMensajes();
        }, 10);
      }, 100);
    } else {
      this.mostrarComponenteCompra = true;
      setTimeout(() => {
        this.mostrarDialogoCompraFisica = true;
        setTimeout(() => {
          this.limpiarMensajes();
        }, 10);
      }, 100);
    }
  }

  actualizar() {
    if (this.esElectronico) {
      this.ingresocompraxml.grabar();
    } else {
      this.ingresocompra.grabar();
    }
  }

  eliminar() {
    //
  }

  cancelar() {
    super.cancelar();

    this.mostrarDialogoCompraFisica = false;
    this.mostrarDialogoCompraxml = false;

    // this.confirmationService.confirm({
    //   message: 'Está seguro que desea cerrar?',
    //   header: 'Confirmación',
    //   accept: () => {
    //     super.cancelar();
    //   }
    // });
  }

  public selectRegistro(reg: any) {
    super.selectRegistro(reg);

    this.esElectronico = this.registro.eselectronico;

    if (this.esElectronico) {
      this.mostrarComponenteCompraXml = true;
      setTimeout(() => {
        this.mostrarDialogoCompraxml = true;

        this.ingresocompraxml.mcampos.cpersona = reg.cpersonaproveedor;
        this.ingresocompraxml.mcampos.ccomprobante = reg.pk.cfacturacompra;
        this.ingresocompraxml.mcampos.numcomprobante = reg.numcomprobante;
        this.ingresocompraxml.mcampos.nproveedor = reg.mdatos.nproveedor;
        this.ingresocompraxml.mcampos.ntipocomprobante = reg.mdatos.ntipocomprobante;
        if (reg.cestatus != 'ING') {
          this.ingresocompraxml.detalle.habilitaringresodetalle = false;
          this.ingresocompraxml.informacionGeneralComponent.accionesEditar.mostrarEditar = false;
          this.ingresocompraxml.informacionGeneralComponent.editarorg = false;
        } else {
          this.ingresocompraxml.detalle.habilitaringresodetalle = true;
          this.ingresocompraxml.informacionGeneralComponent.accionesEditar.mostrarEditar = true;
        }
        this.ingresocompraxml.mcampos.cfacturacompra = this.registro.pk.cfacturacompra;
        this.ingresocompraxml.mcampos.cpersonaproveedor = this.registro.cpersonaproveedor;
        this.ingresocompraxml.consultar();
      }, 100);
    } else {
      this.mostrarComponenteCompra = true;
      setTimeout(() => {
        this.mostrarDialogoCompraFisica = true;

        this.ingresocompra.mcampos.cpersona = reg.cpersonaproveedor;
        this.ingresocompra.mcampos.ccomprobante = reg.pk.cfacturacompra;
        this.ingresocompra.mcampos.numcomprobante = reg.numcomprobante;
        this.ingresocompra.mcampos.nproveedor = reg.mdatos.nproveedor;
        this.ingresocompra.mcampos.ntipocomprobante = reg.mdatos.ntipocomprobante;
        if (reg.cestatus != 'ING') {
          this.ingresocompra.detalle.habilitaringresodetalle = false;
          this.ingresocompra.informacionGeneralComponent.accionesEditar.mostrarEditar = false;
          this.ingresocompra.informacionGeneralComponent.editarorg = false;
        } else {
          this.ingresocompra.detalle.habilitaringresodetalle = true;
          this.ingresocompra.informacionGeneralComponent.accionesEditar.mostrarEditar = true;
        }

        this.ingresocompra.mcampos.cfacturacompra = this.registro.pk.cfacturacompra;
        this.ingresocompra.mcampos.cpersonaproveedor = this.registro.cpersonaproveedor;
        this.ingresocompra.consultar();
      }, 100);
    }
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

    consulta.cantidad = 20;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
    this.mfiltrosigual.esreembolso = true;
    this.mfiltrosigual.cmodulo = 17;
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

  cerrarDialogoCompraFisica() {
    this.mostrarComponenteCompra = false;
    if (this.ingresocompra.grabo) {
      this.recargar(false);
    }
  }

  cerrarDialogoCompraXml() {
    this.mostrarComponenteCompraXml = false;
    if (this.ingresocompraxml.grabo) {
      this.recargar(false);
    }
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.pk.csucursal', {}, {});
    consultaSucursal.cantidad = 1000;
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

    const consEstado = super.crearConsulta('TadqEstatus', 'Y', 't.nombre', null, { 'pk': `in('ING','ANU','FIN')` });
    consEstado.cantidad = 100;
    this.addConsultaCatalogos('ESTADO', consEstado, this.lestado, super.llenaListaCatalogo, 'pk');

    this.ejecutarConsultaCatalogos();
  }
}
