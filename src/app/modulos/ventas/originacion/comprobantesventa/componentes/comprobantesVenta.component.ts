import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ConfirmationService, SelectItem } from 'primeng/api';
import { LovProveedorComponent } from '@cima/modulos/proveedores/lov/proveedor/componentes/lov.proveedor.component';
import { IngresoFacturaComponent } from '../../ingresofactura/componentes/ingresoFactura.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { environment } from 'src/environments/environment';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { NgxMaskPipe } from 'ngx-mask';

@Component({
  selector: 'app-comprobantes-venta',
  templateUrl: 'comprobantesVenta.html',
  standalone: true,
  imports: [SharedModule, LovProveedorComponent, IngresoFacturaComponent, JasperModule, NgxMaskPipe],
})
export class ComprobantesVentaComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('lovProveedor', { static: false })
  public lovProveedores: LovProveedorComponent;

  @ViewChild(IngresoFacturaComponent, { static: false })
  public ingresofactura: IngresoFacturaComponent;

  @ViewChild('reporte', { static: false })
  public jasper: JasperComponent;

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];

  public lagenciastotal: any = [];

  public lestado: SelectItem[] = [{ label: '...', value: null }];

  public lmodulos: SelectItem[] = [{ label: '...', value: null }];

  public lbancoscoop: SelectItem[] = [{ label: '...', value: null }];

  public rangoFingreso: Date[];

  public rangoFcontabilizacion: Date[];

  public lacciones = [];

  mostrarComponenteFactura = false;

  mostrarDialogoFactura = false;

  constructor(router: Router, appService: AppService, public alertService: AlertService, private confirmationService: ConfirmationService) {
    super(router, appService, 'TvenFactura', 'TVENFACTURA', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();

    this.lacciones.push({ id: 1, label: 'Anular Factura', icon: 'pi-fw fa fa-window-close', class: '', metodo: 'anularFactura' });
  }

  ngAfterViewInit() {
  }

  crearNuevo() {

  }

  crearNuevaFactura() {
    this.mostrarComponenteFactura = true;
    setTimeout(() => {
      this.mostrarDialogoFactura = true;
      this.ingresofactura.infGeneral.lsucursales = this.lsucursales;
      this.ingresofactura.infGeneral.lagenciastotal = this.lagenciastotal;
      this.ingresofactura.formapago.lbancoscoop = this.lbancoscoop;
      this.ingresofactura.consultarCatalogos(true);
      setTimeout(() => {
        this.limpiarMensajes();
      }, 10);
    }, 100);
  }

  actualizar() {
    this.ingresofactura.grabar();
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
        rqMantenimiento.cmodulo = 15;
        rqMantenimiento.ctransaccion = 11;
        rqMantenimiento.cfactura = reg.pk.cfactura;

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

    this.mostrarDialogoFactura = false;
  }

  public selectRegistro(reg: any) {
    super.selectRegistro(reg);

    this.mostrarComponenteFactura = true;
    setTimeout(() => {
      this.mostrarDialogoFactura = true;

      this.ingresofactura.mcampos.cpersona = reg.cpersonacliente;
      this.ingresofactura.mcampos.ccomprobante = reg.pk.cfactura;
      this.ingresofactura.mcampos.numcomprobante = reg.numcomprobante;
      this.ingresofactura.mcampos.ncliente = reg.mdatos.ncliente;
      this.ingresofactura.mcampos.ntipocomprobante = reg.mdatos.ntipocomprobante;
      if (!['BOR', 'ABN'].includes(reg.cestatus) || !this.editable) {
        this.ingresofactura.detalle.habilitaringresodetalle = false;
        this.ingresofactura.infGeneral.accionesEditar.mostrarEditar = false;
        this.ingresofactura.infGeneral.editarorg = false;
      } else {
        this.ingresofactura.detalle.habilitaringresodetalle = true;
        this.ingresofactura.infGeneral.accionesEditar.mostrarEditar = true;
      }
      this.ingresofactura.mcampos.cfactura = this.registro.pk.cfactura;
      this.ingresofactura.mcampos.cpersonacliente = this.registro.cpersonacliente;
      this.ingresofactura.infGeneral.lsucursales = this.lsucursales;
      this.ingresofactura.infGeneral.lagenciastotal = this.lagenciastotal;
      this.ingresofactura.formapago.lbancoscoop = this.lbancoscoop;
      this.ingresofactura.consultarCatalogos(false);
      this.ingresofactura.consultar();
    }, 100);
  }

  obtenerAcciones(reg) {
    let laccionesitem = [];
    for (const item of this.lacciones) {
      if (item.id == 1 && reg.cestatus != 'BOR') {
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
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'ncliente', 'i.pk.cpersona = t.cpersonacliente');
    consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.ccompania = t.pk.ccompania and i.pk.csucursal = t.csucursal');
    consulta.addSubquery('TgenAgencia', 'cestablecimiento', 'cestablecimiento', 'i.pk.ccompania = t.pk.ccompania and i.pk.csucursal = t.csucursal and i.pk.cagencia = t.cagencia');
    consulta.addSubquery('TvenEstatus', 'nombre', 'nestado', 'i.pk = t.cestatus');
    consulta.addSubquery('TtrbTipoComprobante', 'nombre', 'ntipocomprobante', 'i.pk = t.ctipocomprobante');
    consulta.addSubquery('TgenModulo', 'nombre', 'nmodulo', 'i.pk = t.cmodulo');

    consulta.cantidad = 20;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
    this.mfiltrosigual.cmodulo = 15;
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
      this.mcampos.ncliente = reg.registro.nombre;
      this.mfiltrosigual.cpersonacliente = reg.registro.cpersona;
      this.consultar();
    }
  }

  limpiarFiltroProveedor() {
    delete this.mcampos.ncliente;
    delete this.mfiltrosigual.cpersonacliente;
    this.consultar();
  }

  cerrarDialogoFactura() {
    this.mostrarComponenteFactura = false;
    if (this.ingresofactura.grabo) {
      this.recargar(false);
    }
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.pk.csucursal', {}, {});
    consultaSucursal.cantidad = 5000;
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

    const consEstado = super.crearConsulta('TvenEstatus', 'Y', 't.nombre', {}, {});
    consEstado.cantidad = 100;
    this.addConsultaCatalogos('ESTADO', consEstado, this.lestado, super.llenaListaCatalogo, 'pk');

    const consModulo = super.crearConsulta('TgenModulo', 'Y', 't.nombre', null, { pk: `in(15,6,5,7)` });
    consEstado.cantidad = 20;
    this.addConsultaCatalogos('MODULOS', consModulo, this.lmodulos, super.llenaListaCatalogo, 'pk');

    const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
    consultaAgencia.cantidad = 500;
    this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);

    const consBancos = super.crearConsulta('TcajBanco', 'Y', 't.nombre', null, { pk: 'in(select c.pk.cbanco from TcajBancoCuentas c where c.activo=1)' }, { activo: 1 });
    consBancos.cantidad = 500;
    this.addConsultaCatalogos('BANCOS', consBancos, this.lbancoscoop, super.llenaListaCatalogo, 'pk');

    this.ejecutarConsultaCatalogos();
  }

  public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
    componente.lagenciastotal = pListaResp;
  }

  postQueryCatalogos(resp) {
    this.consultar();
  }

  public descargarReporte(): void {
    if (this.rangoFingreso == null && this.rangoFcontabilizacion == null && this.estaVacio(this.mfiltrosigual.csucursal) && this.estaVacio(this.mfiltrosigual.cpersonacliente) && this.estaVacio(this.mfiltrosigual.cestatus)) {
      this.mostrarMensajeError('FILTROS REQUERIDOS');
      return;
    }
    this.jasper.nombreArchivo = 'REPORTE-FACTURAS';
    this.jasper.nombreReporteJasper = '15/facturas.jasper';

    this.jasper.parametros.csucursalreporte = null;
    if (!this.estaVacio(this.mfiltrosigual.csucursal)) {
      this.jasper.parametros.csucursalreporte = this.mfiltrosigual.csucursal + "|int";
    }

    this.jasper.parametros.cpersonacliente = null;
    if (!this.estaVacio(this.mfiltrosigual.cpersonacliente)) {
      this.jasper.parametros.cpersonacliente = this.mfiltrosigual.cpersonacliente + "|long";
    }

    this.jasper.parametros.cestado = null;
    if (!this.estaVacio(this.mfiltrosigual.cestatus)) {
      this.jasper.parametros.cestado = this.mfiltrosigual.cestatus;
    }

    this.jasper.parametros.fingresoini = null;
    this.jasper.parametros.fingresofin = null;
    if (this.rangoFingreso != null) {
      this.jasper.parametros.fingresoini = this.fechaToInteger(this.rangoFingreso[0]) + "|int";
      this.jasper.parametros.fingresofin = this.fechaToInteger(this.rangoFingreso[1]) + "|int";
    }

    this.jasper.parametros.fcontabilizacionini = null;
    this.jasper.parametros.fcontabilizacionfin = null;
    if (this.rangoFcontabilizacion != null) {
      this.jasper.parametros.fcontabilizacionini = this.fechaToInteger(this.rangoFcontabilizacion[0]) + "|int";
      this.jasper.parametros.fcontabilizacionfin = this.fechaToInteger(this.rangoFcontabilizacion[1]) + "|int";
    }

    this.jasper.parametros.cmoduloingreso = this.mfiltrosigual.cmodulo;

    this.jasper.generaReporteCore();
  }
}
