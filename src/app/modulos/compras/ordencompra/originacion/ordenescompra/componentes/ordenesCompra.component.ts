import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ConfirmationService, SelectItem } from 'primeng/api';
import { LovProveedorComponent } from '@cima/modulos/proveedores/lov/proveedor/componentes/lov.proveedor.component';
import { IngresoOrdenCompraComponent } from '../../ingresoordencompra/componentes/ingresoOrdenCompra.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-ordenes-compra',
  templateUrl: 'ordenesCompra.html',
  standalone: true,
  imports: [SharedModule, LovProveedorComponent, IngresoOrdenCompraComponent]
})
export class OrdenesCompraComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('lovProveedor', { static: false })
  public lovProveedores: LovProveedorComponent;

  @ViewChild(IngresoOrdenCompraComponent, { static: false })
  public ingresocompra: IngresoOrdenCompraComponent;

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];

  public lestado: SelectItem[] = [{ label: '...', value: null }];

  public lacciones = [];

  mostrarComponenteCompra = false;

  constructor(router: Router, appService: AppService, public alertService: AlertService, private confirmationService: ConfirmationService) {
    super(router, appService, 'TadqOrdenCompra', 'TADQORDENCOMPRA', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultar();

    this.lacciones.push({ id: 1, label: 'Anular Orden de Compra', icon: 'pi-fw fa fa-window-close', class: '', metodo: 'anularOrden' });
  }

  ngAfterViewInit() {
    this.consultarCatalogos();
  }

  crearNuevo() {

  }

  crearNuevaOrden() {
    this.mostrarComponenteCompra = true;
    setTimeout(() => {
      this.mostrarDialogoGenerico = true;
      setTimeout(() => {
        this.limpiarMensajes();
      }, 10);
    }, 100);
  }


  actualizar() {
    this.ingresocompra.grabar();
  }

  eliminar() {
    //
  }

  anularOrden(reg) {
    this.confirmationService.confirm({
      message: 'Está seguro que desea anular la orden de compra?',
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
        rqMantenimiento.ctransaccion = 55;
        rqMantenimiento.cordencompra = reg.pk.cordencompra;

        this.appService.dtoServicios.ejecutarRestMantenimiento(rqMantenimiento, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API }).subscribe(
          resp => {
            this.limpiarMensajes();
            this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
            this.enproceso = false;
            if (resp.cod === 'OK') {
              this.alertService.mostrarAlerta('ORDEN DE COMPRA ANULADA CON ÉXITO', true);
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
    this.mostrarDialogoGenerico = false

    this.mostrarComponenteCompra = true;
    setTimeout(() => {
      this.mostrarDialogoGenerico = true;
      if (reg.cestadoorden == 'APR' || reg.cestadoorden == 'FIN') {
        this.ingresocompra.detalle.habilitaringresodetalle = false;
        this.ingresocompra.informacionGeneralComponent.accionesEditar.mostrarEditar = false;
        this.ingresocompra.informacionGeneralComponent.editarorg = false;
      } else {
        this.ingresocompra.detalle.habilitaringresodetalle = true;
        this.ingresocompra.informacionGeneralComponent.accionesEditar.mostrarEditar = true;
      }
      this.ingresocompra.mcampos.cordencompra = this.registro.pk.cordencompra;
      this.ingresocompra.mcampos.cpersonaproveedor = this.registro.cpersonaproveedor;
      this.ingresocompra.consultar();
    }, 100);
  }


  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.fingreso desc', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.addSubquery('TadqEstadoOrden', 'nombre', 'nestado', 'i.pk = t.cestadoorden');
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'nproveedor', 'i.pk.ccompania = t.pk.ccompania and i.pk.cpersona = t.cpersonaproveedor');
    consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.ccompania = t.pk.ccompania and i.pk.csucursal = t.csucursal');

    consulta.cantidad = 30;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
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
    this.lovProveedores.rqConsulta.mdatos.isProveedor = true;
    this.lovProveedores.showDialog();
  }

  fijarLovProveedorSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.nproveedor = reg.registro.nombre;
      this.mfiltros.cpersonaproveedor = reg.registro.cpersona;
      this.consultar();
    }
  }

  limpiarFiltroProveedor() {
    delete this.mcampos.nproveedor;
    delete this.mfiltros.cpersonaproveedor;
    this.consultar();
  }

  cerrarDialogoOrdenCompra() {
    this.mostrarComponenteCompra = false;
    if (this.ingresocompra.grabo) {
      this.recargar(false);
    }
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.pk.csucursal', {}, {});
    consultaSucursal.cantidad = 1000;
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

    const consEstado = super.crearConsulta('TadqEstadoOrden', 'Y', 't.nombre', {}, {});
    consEstado.cantidad = 100;
    this.addConsultaCatalogos('ESTADO', consEstado, this.lestado, super.llenaListaCatalogo, 'pk');

    this.ejecutarConsultaCatalogos();
  }
}
