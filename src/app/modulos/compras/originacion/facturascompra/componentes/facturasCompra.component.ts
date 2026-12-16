import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ConfirmationService, SelectItem } from 'primeng/api';
import { LovProveedorComponent } from '@cima/modulos/proveedores/lov/proveedor/componentes/lov.proveedor.component';
import { IngresoCompraComponent } from '../../ingresocompra/componentes/ingresoCompra.component';
import { IngresoCompraXmlComponent } from '../../ingresocompraxml/componentes/ingresoCompraXml.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { environment } from 'src/environments/environment';
import { LovEmpleadoComponent } from '@cima/modulos/talentohumano/lov/empleado/componentes/lov.empleado.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { NgxMaskPipe } from 'ngx-mask';

@Component({
  selector: 'app-facturas-compra',
  templateUrl: 'facturasCompra.html',
  standalone: true,
  imports: [SharedModule, LovProveedorComponent, IngresoCompraComponent, IngresoCompraXmlComponent,
    JasperModule, NgxMaskPipe, LovEmpleadoComponent]
})
export class FacturasCompraComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('lovProveedor', { static: false })
  public lovProveedores: LovProveedorComponent;

  @ViewChild(IngresoCompraComponent, { static: false })
  public ingresocompra: IngresoCompraComponent;

  @ViewChild(IngresoCompraXmlComponent, { static: false })
  public ingresocompraxml: IngresoCompraXmlComponent;

  @ViewChild('reporte', { static: false })
  public jasper: JasperComponent;

  @ViewChild('lovFuncionarios', { static: false })
  public lovFuncionarios: LovEmpleadoComponent;

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];

  public lestado: SelectItem[] = [{ label: '...', value: null }];

  public ltipoelectronica: SelectItem[] = [{ label: '...', value: null }];

  public rangoFingreso: Date[];

  public rangoFcontabilizacion: Date[];

  public lacciones = [];

  mostrarComponenteCompra = false;

  mostrarComponenteCompraXml = false;

  mostrarDialogoCompraFisica = false;

  mostrarDialogoCompraxml = false;

  esElectronico = false;

  constructor(router: Router, appService: AppService, public alertService: AlertService, private confirmationService: ConfirmationService) {
    super(router, appService, 'TadqFactura', 'TADQFACTURA', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultar();

    this.lacciones.push({ id: 1, label: 'Anular Factura', icon: 'pi-fw fa fa-window-close', class: '', metodo: 'anularFactura' });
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
        this.ingresocompraxml.consultarCatalogos(true);
        setTimeout(() => {
          this.limpiarMensajes();
        }, 10);
      }, 100);
    } else {
      this.mostrarComponenteCompra = true;
      setTimeout(() => {
        this.mostrarDialogoCompraFisica = true;
        this.ingresocompra.consultarCatalogos(true);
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


  anularFactura(reg) {
    this.confirmationService.confirm({
      message: 'Está seguro que desea anular la factura?',
      header: 'Confirmación',
      acceptLabel: 'Sí',
      rejectLabel: 'No',
      acceptIcon: 'pi pi-check',
      rejectIcon: 'pi pi-times',
      accept: () => {
        const rqMantenimiento: any = {};
        rqMantenimiento.CODMODULOORIGEN = this.mod;
        rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
        rqMantenimiento.cmodulo = 17;
        rqMantenimiento.ctransaccion = 11;
        rqMantenimiento.cfactura = reg.pk.cfacturacompra;

        this.appService.dtoServicios.ejecutarRestMantenimiento(rqMantenimiento, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API }).subscribe(
          resp => {
            this.limpiarMensajes();
            this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
            this.enproceso = false;
            if (resp.cod === 'OK') {
              this.alertService.mostrarAlerta('FACTURA ANULADA CON ÉXITO', true);
              this.consultar();
            }
          },
          error => {
            this.appService.dtoServicios.manejoError(this.tabid, error);
            this.enproceso = false;
            this.grabo = false;
          }
        );
      }
    });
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
        if (reg.cestatus != 'ING' || !this.editable) {
          this.ingresocompraxml.detalle.habilitaringresodetalle = false;
          this.ingresocompraxml.informacionGeneralComponent.accionesEditar.mostrarEditar = false;
          this.ingresocompraxml.informacionGeneralComponent.editarorg = false;
        } else {
          this.ingresocompraxml.detalle.habilitaringresodetalle = true;
          this.ingresocompraxml.informacionGeneralComponent.accionesEditar.mostrarEditar = true;
        }
        this.ingresocompraxml.mcampos.cfacturacompra = this.registro.pk.cfacturacompra;
        this.ingresocompraxml.mcampos.cpersonaproveedor = this.registro.cpersonaproveedor;
        this.ingresocompraxml.mcampos.cpersonaadministrador = this.registro.cpersonaadministrador;
        this.ingresocompraxml.consultarCatalogos(false);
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
        if (reg.cestatus != 'ING' || !this.editable) {
          this.ingresocompra.detalle.habilitaringresodetalle = false;
          this.ingresocompra.informacionGeneralComponent.accionesEditar.mostrarEditar = false;
          this.ingresocompra.informacionGeneralComponent.editarorg = false;
        } else {
          this.ingresocompra.detalle.habilitaringresodetalle = true;
          this.ingresocompra.informacionGeneralComponent.accionesEditar.mostrarEditar = true;
        }
        this.ingresocompra.mcampos.cfacturacompra = this.registro.pk.cfacturacompra;
        this.ingresocompra.mcampos.cpersonaproveedor = this.registro.cpersonaproveedor;
        this.ingresocompra.mcampos.cpersonaadministrador = this.registro.cpersonaadministrador;
        this.ingresocompra.consultarCatalogos(false);
        this.ingresocompra.consultar();
      }, 100);
    }
  }

  obtenerAcciones(reg) {
    let laccionesitem = [];
    for (const item of this.lacciones) {
      if (item.id == 1 && reg.cestatus != 'ING') {
        continue;
      }
      laccionesitem.push(item);

      return laccionesitem;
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
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'nadministrador', 'i.pk.cpersona = t.cpersonaadministrador');
    consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.ccompania = t.pk.ccompania and i.pk.csucursal = t.csucursal');
    consulta.addSubquery('TgenAgencia', 'cestablecimiento', 'cestablecimiento', 'i.pk.ccompania = t.pk.ccompania and i.pk.csucursal = t.csucursal and i.pk.cagencia = t.cagencia');
    consulta.addSubquery('TadqEstatus', 'nombre', 'nestado', 'i.pk = t.cestatus');
    consulta.addSubquery('TtrbTipoComprobante', 'nombre', 'ntipocomprobante', 'i.pk = t.ctipocomprobante');

    consulta.cantidad = 20;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
    this.mfiltrosigual.esreembolso = false;
    this.mfiltrosigual.cmodulo = 17;
    this.mfiltrosesp.ctipocomprobante = 'not in(select tc.pk from  TtrbTipoComprobante tc where tc.esliquidacioncompra=true)';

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
      this.jasper.parametros.csucursalreporte = this.mfiltrosigual.csucursal + "|int";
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
      this.jasper.parametros.fingresoini = this.fechaToInteger(this.rangoFingreso[0]) + "|int";
      this.jasper.parametros.fingresofin = this.fechaToInteger(this.rangoFingreso[1]);
    }

    this.jasper.parametros.fcontabilizacionini = null;
    this.jasper.parametros.fcontabilizacionfin = null;
    if (this.rangoFcontabilizacion != null) {
      this.jasper.parametros.fcontabilizacionini = this.fechaToInteger(this.rangoFcontabilizacion[0]) + "|int";
      this.jasper.parametros.fcontabilizacionfin = this.fechaToInteger(this.rangoFcontabilizacion[1]);
    }

    this.jasper.generaReporteCore();
  }

  mostrarLovFuncionario(): void {
    this.lovFuncionarios.showDialog();
  }

  fijarLovFuncionarioSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.npersonaadministrador = reg.registro.nombre;
      this.mfiltrosigual.cpersonaadministrador = reg.registro.cpersona;
      this.consultar();
    }
  }

  limpiarFiltroAdministrador() {
    delete this.mcampos.npersonaadministrador;
    delete this.mfiltrosigual.cpersonaadministrador;
    this.consultar();
  }
}
