import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ConfirmationService, SelectItem } from 'primeng/api';
import { LovProveedorComponent } from '@cima/modulos/proveedores/lov/proveedor/componentes/lov.proveedor.component';
import { IngresoLiqCompraProveedoresComponent } from '../../ingresoliqcompraproveedores/componentes/ingresoLiqCompraProveedores.component';
import { IngresoLiqCompraReembolsosComponent } from '../../ingresoliqcomprareembolsos/componentes/ingresoLiqCompraReembolsos.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { NgxMaskPipe } from 'ngx-mask';

@Component({
  selector: 'app-liquidaciones-compra',
  templateUrl: 'liquidacionesCompra.html',
  standalone: true,
  imports: [SharedModule, LovProveedorComponent, IngresoLiqCompraProveedoresComponent, IngresoLiqCompraReembolsosComponent,
    NgxMaskPipe]
})
export class LiquidacionesCompraComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('lovProveedor', { static: false })
  public lovProveedores: LovProveedorComponent;

  @ViewChild(IngresoLiqCompraProveedoresComponent, { static: false })
  public ingresoliqcompraprov: IngresoLiqCompraProveedoresComponent;

  @ViewChild(IngresoLiqCompraReembolsosComponent, { static: false })
  public ingresoliqcomprareem: IngresoLiqCompraReembolsosComponent;

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];

  public lestado: SelectItem[] = [{ label: '...', value: null }];

  public ltipoliq: SelectItem[] = [{ label: '...', value: null }];

  public rangoFingreso: Date[];

  public rangoFcontabilizacion: Date[];

  public lacciones = [];

  mostrarLiqCompraProv = false;

  mostrarLiqCompraReem = false;

  mostrarDialogoLiqCompraProv = false;

  mostrarDialogoLiqCompraReem = false;

  esReembolso = false;

  constructor(router: Router, appService: AppService, public alertService: AlertService, private confirmationService: ConfirmationService) {
    super(router, appService, 'TadqFactura', 'TADQFACTURA', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultar();

    this.lacciones.push({ id: 1, label: 'Anular Liquidación', icon: 'pi-fw fa fa-window-close', class: '', metodo: 'anularLiquidacion' });
  }

  ngAfterViewInit() {
    this.consultarCatalogos();

    this.ltipoliq.push({ label: 'Liq. Proveedores', value: false });
    this.ltipoliq.push({ label: 'Liq. Reembolso', value: true });
  }

  crearNuevo() {

  }

  crearNuevaFactura(esReembolso) {
    this.esReembolso = esReembolso;
    // this.mostrarDialogoCompraxml = false;
    // this.mostrarDialogoCompraFisica = false;

    if (this.esReembolso) {
      this.mostrarLiqCompraReem = true;
      setTimeout(() => {
        this.mostrarDialogoLiqCompraReem = true;
        this.ingresoliqcomprareem.consultarCatalogos(true);
        setTimeout(() => {
          this.limpiarMensajes();
        }, 10);
      }, 100);
    } else {
      this.mostrarLiqCompraProv = true;
      setTimeout(() => {
        this.mostrarDialogoLiqCompraProv = true;
        this.ingresoliqcompraprov.consultarCatalogos(true);
        setTimeout(() => {
          this.limpiarMensajes();
        }, 10);
      }, 100);
    }
  }

  actualizar() {
    if (this.esReembolso) {
      this.ingresoliqcomprareem.grabar();
    } else {
      this.ingresoliqcompraprov.grabar();
    }
  }

  eliminar() {
    //
  }

  anularLiquidacion(reg) {
    this.confirmationService.confirm({
      message: 'Está seguro que desea anular la liquidación de compras?',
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
              this.alertService.mostrarAlerta('LIQUIDACIÓN DE COMPRAS ANULADA CON ÉXITO', true);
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

    this.mostrarDialogoLiqCompraProv = false;
    this.mostrarDialogoLiqCompraReem = false;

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

    this.esReembolso = this.registro.esliqreembolso;

    if (this.esReembolso) {
      this.mostrarLiqCompraReem = true;
      setTimeout(() => {
        this.mostrarDialogoLiqCompraReem = true;

        this.ingresoliqcomprareem.mcampos.cpersona = reg.cpersonaproveedor;
        this.ingresoliqcomprareem.mcampos.ccomprobante = reg.pk.cfacturacompra;
        this.ingresoliqcomprareem.mcampos.numcomprobante = reg.numcomprobante;
        this.ingresoliqcomprareem.mcampos.nproveedor = reg.mdatos.nproveedor;
        this.ingresoliqcomprareem.mcampos.ntipocomprobante = reg.mdatos.ntipocomprobante;
        if (reg.cestatus != 'ING' || !this.editable) {
          this.ingresoliqcomprareem.detalle.habilitaringresodetalle = false;
          this.ingresoliqcomprareem.informacionGeneralComponent.accionesEditar.mostrarEditar = false;
          this.ingresoliqcomprareem.informacionGeneralComponent.editarorg = false;
        } else {
          this.ingresoliqcomprareem.detalle.habilitaringresodetalle = true;
          this.ingresoliqcomprareem.informacionGeneralComponent.accionesEditar.mostrarEditar = true;
        }
        this.ingresoliqcomprareem.mcampos.cfacturacompra = this.registro.pk.cfacturacompra;
        this.ingresoliqcomprareem.mcampos.cpersonaproveedor = this.registro.cpersonaproveedor;
        this.ingresoliqcomprareem.consultarCatalogos(false);
        this.ingresoliqcomprareem.consultar();
      }, 100);
    } else {
      this.mostrarLiqCompraProv = true;
      setTimeout(() => {
        this.mostrarDialogoLiqCompraProv = true;

        this.ingresoliqcompraprov.mcampos.cpersona = reg.cpersonaproveedor;
        this.ingresoliqcompraprov.mcampos.ccomprobante = reg.pk.cfacturacompra;
        this.ingresoliqcompraprov.mcampos.numcomprobante = reg.numcomprobante;
        this.ingresoliqcompraprov.mcampos.nproveedor = reg.mdatos.nproveedor;
        this.ingresoliqcompraprov.mcampos.ntipocomprobante = reg.mdatos.ntipocomprobante;
        if (reg.cestatus != 'ING' || !this.editable) {
          this.ingresoliqcompraprov.detalle.habilitaringresodetalle = false;
          this.ingresoliqcompraprov.informacionGeneralComponent.accionesEditar.mostrarEditar = false;
          this.ingresoliqcompraprov.informacionGeneralComponent.editarorg = false;
        } else {
          this.ingresoliqcompraprov.detalle.habilitaringresodetalle = true;
          this.ingresoliqcompraprov.informacionGeneralComponent.accionesEditar.mostrarEditar = true;
        }
        this.ingresoliqcompraprov.mcampos.cfacturacompra = this.registro.pk.cfacturacompra;
        this.ingresoliqcompraprov.mcampos.cpersonaproveedor = this.registro.cpersonaproveedor;
        this.ingresoliqcompraprov.consultarCatalogos(false);
        this.ingresoliqcompraprov.consultar();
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
    this.mfiltrosesp.ctipocomprobante = 'in(select tc.pk from  TtrbTipoComprobante tc where tc.esliquidacioncompra=true)';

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

  cerrarDialogoLiqCompraProv() {
    this.mostrarLiqCompraProv = false;
    if (this.ingresoliqcompraprov.grabo) {
      this.recargar(false);
    }
  }

  cerrarDialogoLiqCompraReem() {
    this.mostrarLiqCompraReem = false;
    if (this.ingresoliqcomprareem.grabo) {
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
}
