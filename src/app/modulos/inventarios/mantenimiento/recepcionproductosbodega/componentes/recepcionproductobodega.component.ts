import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovComprobanteCompraInventarioComponent } from '@cima/modulos/inventarios/lov/comprobantes/componentes/lov.comprobanteCompra.component';
import { ComprobanteCompraComponent } from '../submodulos/_comprobanteCompra.component';
import { ComprobanteCompraDetalleComponent } from '../submodulos/_comprobanteCompraDetalle.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-recepcion-producto-bodega',
  templateUrl: 'recepcionproductobodega.html',
  standalone: true,
  imports: [SharedModule, LovComprobanteCompraInventarioComponent, ComprobanteCompraDetalleComponent, ComprobanteCompraComponent],
})
export class RecepcionProductoBodegaComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(ComprobanteCompraComponent, { static: true })
  comprobanteCompraComponent: ComprobanteCompraComponent;

  @ViewChild(ComprobanteCompraDetalleComponent, { static: true })
  comprobanteCompraDetalleComponent: ComprobanteCompraDetalleComponent;

  @ViewChild(LovComprobanteCompraInventarioComponent, { static: true })
  lovComprobantes: LovComprobanteCompraInventarioComponent;

  public lbodega: SelectItem[] = [{ label: '...', value: null }];

  public lmonedas: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'RECEPCIONPRODUCTO', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
    this.consultarCatalogos();
  }

  crearNuevo() {
    super.crearNuevo();
  }

  actualizar() {
    super.actualizar();
  }

  eliminar() {
  }

  cancelar() {
    super.cancelar();
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta() {
    this.fijarFiltrosConsulta();
    // Consulta datos.
    const conComprobante = this.comprobanteCompraComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.comprobanteCompraComponent.alias, conComprobante);

    const conComprobanteDetalle = this.comprobanteCompraDetalleComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.comprobanteCompraDetalleComponent.alias, conComprobanteDetalle);
  }

  private fijarFiltrosConsulta() {
    this.comprobanteCompraComponent.mfiltrosigual.pk_cfacturacompra = this.mcampos.ccomprobante;
    this.comprobanteCompraDetalleComponent.mfiltrosigual.pk_cfacturacompra = this.mcampos.ccomprobante;
    this.comprobanteCompraDetalleComponent.mfiltrosesp.coperacion = ` in (select i.pk from TinvOperacion i where i.esinventario = 1 )`;

    this.comprobanteCompraComponent.fijarFiltrosConsulta();
    this.comprobanteCompraDetalleComponent.fijarFiltrosConsulta();
  }

  validaFiltrosConsulta(): boolean {
    return this.comprobanteCompraComponent.validaFiltrosConsulta() && this.comprobanteCompraDetalleComponent.validaFiltrosConsulta();
  }

  /** Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    this.comprobanteCompraComponent.postQuery(resp);
    this.comprobanteCompraDetalleComponent.postQuery(resp);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.limpiarMensajes();
    this.lmantenimiento = []; // Encerar Mantenimiento

    if (this.estaVacio(this.mcampos.cbodega)) {
      return this.mostrarMensajeError("SELECCIONE LA BODEGA DE RECEPCIÓN");
    }

    const [reg] = this.comprobanteCompraDetalleComponent.lregistros.filter(o => {
      return !this.estaVacio(o.cantidadrecibida);
    });
    if (this.estaVacio(reg)) {
      return this.mostrarMensajeError("INGRESE AL MENOS UN DETALLE DE FACTURA DE LA FACTURA");
    }

    this.rqMantenimiento.cpersonaproveedor = this.mcampos.cpersonaproveedor;
    this.rqMantenimiento.LOPERACIONRECIBIDA = [];

    this.rqMantenimiento.recibioenbodega = this.comprobanteCompraComponent.registro.recibioenbodega;
    this.rqMantenimiento.cfacturacompra = this.comprobanteCompraComponent.registro.pk.cfacturacompra;

    super.addMantenimientoPorAlias(this.comprobanteCompraComponent.alias, this.comprobanteCompraComponent.getMantenimiento(1));
    super.addMantenimientoPorAlias(this.comprobanteCompraDetalleComponent.alias, this.comprobanteCompraDetalleComponent.getMantenimiento(2));

    let [detalle] = this.lmantenimiento.filter(mantenimiento => { return mantenimiento.alias === 'COMPROBANTEDETALLECOMPRA' });

    if (!this.estaVacio(detalle)) {
      this.rqMantenimiento.LOPERACIONRECIBIDA = detalle.mantenimiento.upd.filter(o => { return !this.estaVacio(o.cantidadrecibida) })
        .map(o => {
          return {
            coperacion: o.coperacion,
            cantidad: o.cantidadrecibida,
            preciounitario: o.preciounitario,
            cbodega: this.mcampos.cbodega,
            cfacturacompra: o.pk.cfacturacompra,
            iva: this.validaIva(o)
          }
        });
    }
    // para adicionar otros entity bean super.addMantenimientoPorAlias('alias',mantenimiento);  pude ser de otros componentes
    super.grabar();
  }

  private validaIva(reg: any): number {
    if (!this.estaVacio(reg.mdatos.porcentaje0)) {
      return reg.mdatos.porcentaje0
    }
    if (!this.estaVacio(reg.mdatos.porcentaje12)) {
      return reg.mdatos.porcentaje12
    }
    if (!this.estaVacio(reg.mdatos.porcentaje14)) {
      return reg.mdatos.porcentaje14
    }
    return 0;
  }

  public crearDtoMantenimiento() {
    // No existe para el padre
  }

  validaGrabar() {
    return this.comprobanteCompraComponent.validaGrabar() && this.comprobanteCompraDetalleComponent.validaGrabar();
  }

  public postCommit(resp: any) {
    this.comprobanteCompraComponent.postCommit(resp, this.getDtoMantenimiento(this.comprobanteCompraComponent.alias));
    this.comprobanteCompraDetalleComponent.postCommit(resp, this.getDtoMantenimiento(this.comprobanteCompraDetalleComponent.alias));
  }

  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();

    const consultaBodega = super.crearConsulta('TinvBodega', 'Y', 't.nombre', {}, {});
    consultaBodega.cantidad = 100;
    this.addConsultaCatalogos('BODEGA', consultaBodega, this.lbodega, super.llenaListaCatalogo, 'pk', this.componentehijo, true);

    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.pk.csucursal', {}, {});
    consultaSucursal.cantidad = 100;
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.comprobanteCompraComponent.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

    const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
    consultaAgencia.cantidad = 500;
    this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.comprobanteCompraComponent.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);

    const consultaMoneda = super.crearConsulta("TgenMoneda", "Y", "t.nombre", {}, {});
    this.addConsultaCatalogos("MONEDAS", consultaMoneda, this.lmonedas, this.llenaListaCatalogo, "pk", this.componentehijo);

    this.ejecutarConsultaCatalogos();
  }

  public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
    componente.comprobanteCompraComponent.lagenciastotal = pListaResp;
  }

  mostrarLovComprobante(): void {
    this.lovComprobantes.mfiltrosesp.cestatus = "in ('CON', 'PAG') ";
    this.lovComprobantes.mfiltrosigual.cmodulo = 17;
    this.lovComprobantes.mfiltrosigual.esinventario = true;
    this.lovComprobantes.mfiltrosigual.recibioenbodega = false;
    this.lovComprobantes.mfiltrosigual.ctipocomprobante = 1;
    this.lovComprobantes.showDialog();
  }

  fijarLovComprobante(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.cpersonaproveedor = reg.registro.cpersonaproveedor;
      this.mcampos.ccomprobante = reg.registro.pk.cfacturacompra;
      this.mcampos.numcomprobante = reg.registro.numcomprobante;
      this.mcampos.nproveedor = reg.registro.mdatos.nproveedor;
      this.mcampos.ntipocomprobante = reg.registro.mdatos.ntipocomprobante;
      this.consultar();
    }
  }

}
