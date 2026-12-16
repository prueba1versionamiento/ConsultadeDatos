import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { ProductoTarjetaCreditoComponent } from '../submodulos/productos/componentes/_productoTarjetaCredito.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-producto-tarjeta',
  templateUrl: 'productoTarjeta.html',
  standalone: true,
  imports: [SharedModule, ProductoTarjetaCreditoComponent],
})
export class ProductoTarjetaComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(ProductoTarjetaCreditoComponent, { static: false })
  productosComponent: ProductoTarjetaCreditoComponent;


  public lproducto: SelectItem[] = [{ label: '...', value: null }];
  public ltipoproductototal: any = [];
  public ltipoproducto: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'CREAPRODUCTOS', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);
    this.consultarCatalogos();
  }

  ngAfterViewInit() {
  }

  selectRegistro(registro: any) {
    // No existe para el padre
  }

  crearNuevo() {
    // No existe para el padre
  }

  actualizar() {
    // No existe para el padre
  }

  eliminar() {
    // No existe para el padre
  }

  cancelar() {
    // No existe para el padre
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta() {
    this.fijarFiltrosConsulta();
    // Consulta datos.
    const conProductos = this.productosComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.productosComponent.alias, conProductos);


  }

  private fijarFiltrosConsulta() {
    this.productosComponent.fijarFiltrosConsulta();

  }

  validaFiltrosConsulta(): boolean {
    return this.productosComponent.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    this.productosComponent.postQuery(resp);
  }

  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    if (!this.validaGrabar()) {
      return;
    }
    super.addMantenimientoPorAlias(this.productosComponent.alias, this.productosComponent.getMantenimiento(1));
    super.grabar();
  }

  validaGrabar() {

    if (this.productosComponent.editable) {
      this.mostrarMensajeError('NO HA REALIZADADO LA VALIDACIÓN DEL FORMULARIO[PRODUCTOS]');
      return false
    }

    return true;
  }

  public crearDtoMantenimiento() {
    // No existe para el padre
  }

  public postCommit(resp: any) {
    this.productosComponent.postCommitEntityBean(resp, this.getDtoMantenimiento(this.productosComponent.alias));
  }

  consultarCatalogos(): any {
    this.limpiarMensajes();
    this.lconsulta = [];
    this.llenarConsultaCatalogos();

    this.appService.dtoServicios.ejecutarConsultaRest(this.getRequestConsulta('C'), { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe(
        resp => {
          this.manejaRespuestaCatalogos(resp);
        },
        error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        });
  }

  llenarConsultaCatalogos(): void {
    const mfiltrosProd: any = { pk_cmodulo: 37, activo: true };
    const consultaProd = super.crearConsulta('TgenProducto', 'Y', 't.nombre', mfiltrosProd, null);
    consultaProd.cantidad = 50;
    this.addConsultaPorAlias('PRODUCTO', consultaProd);

    const mfiltrosTipoProd: any = { pk_cmodulo: 37, activo: true };
    const consultaTipoProd = super.crearConsulta('TgenTipoProducto', 'Y', 't.pk.ctipoproducto', mfiltrosTipoProd, {});
    consultaTipoProd.cantidad = 100;
    this.addConsultaPorAlias('TIPOPRODUCTO', consultaTipoProd);

    const consultaMoneda = super.crearConsulta('TgenMoneda', 'Y', 't.nombre', {}, {});
    consultaMoneda.cantidad = 50;
    this.addConsultaPorAlias('MONEDA', consultaMoneda);

  }

  /**Manejo respuesta de consulta de catalogos. */
  private manejaRespuestaCatalogos(resp: any) {
    const msgs = [];
    if (resp.cod === 'OK') {
      this.llenaListaCatalogo(this.lproducto, resp.PRODUCTO, 'pk.cproducto');
      this.ltipoproductototal = resp.TIPOPRODUCTO;

    }
    this.lconsulta = [];
  }

  limpiar() {
    this.ltipoproducto = [];
    this.mfiltros.pk_ctipoproducto = null;
    this.productosComponent.mfiltros.pk_cproducto = 0;
    this.consultar();
  }

  cambiarTipoProducto(event: any): any {
    if (this.mfiltros.pk_cproducto === undefined || this.mfiltros.pk_cproducto === null) {
      this.limpiar();
      return;
    }
    this.fijarListaTipoProducto(Number(event.value));
  }

  fijarListaTipoProducto(cproducto: any) {
    this.ltipoproducto = [];
    //  this.ltipoproducto.push({ label: '...', value: null });
    for (const i in this.ltipoproductototal) {
      if (this.ltipoproductototal.hasOwnProperty(i)) {
        const reg: any = this.ltipoproductototal[i];
        if (reg !== undefined && reg.value !== null && reg.pk.cproducto === Number(cproducto)) {
          this.ltipoproducto.push({ label: reg.nombre, value: reg.pk.ctipoproducto });
        }
      }
    }

    this.mfiltros.ctipoproducto = null;
    if (this.ltipoproducto.length <= 0) {
      this.ltipoproducto.push({ label: '...', value: null });
    } else {
      this.llenaListaTipoProducto(this.ltipoproducto, this.componentehijo);
    }

  }

  public llenaListaTipoProducto(pLista: any, componentehijo = null) {
    if (pLista.length === 0) {
      componentehijo.mfiltros.pk_ctipoproducto = null;
      componentehijo.ltipoproducto = [];
      componentehijo.mostrarMensajeError('NO EXISTE DATOS DE TIPO PRODUCTO PARA EL PRODUCTO SELECCIONADO');
      return;
    }

    componentehijo.mfiltros.pk_ctipoproducto = pLista[0].value;
    componentehijo.productosComponent.mfiltros.pk_cproducto = componentehijo.mfiltros.pk_cproducto;
    componentehijo.productosComponent.mfiltros.pk_ctipoproducto = pLista[0].value;

    componentehijo.mostrar(null);
    componentehijo.consultar();
  }


  mostrar(event: any): any {
    if (this.mfiltros.pk_cproducto === undefined || this.mfiltros.pk_ctipoproducto === null) {
      return;
    }
    this.productosComponent.mfiltros.pk_cmodulo = 37;
    this.productosComponent.mfiltros.pk_cproducto = this.mfiltros.pk_cproducto;
    this.productosComponent.mfiltros.pk_ctipoproducto = this.mfiltros.pk_ctipoproducto;
    this.consultar();
  }
}
