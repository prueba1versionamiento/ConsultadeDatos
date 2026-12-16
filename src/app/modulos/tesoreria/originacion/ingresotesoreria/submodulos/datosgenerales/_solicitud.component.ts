import { Component, OnInit, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { SelectItem } from 'primeng/api';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-solicitud-tes',
  template: '',
  standalone: true,
  imports: [SharedModule]
})
export class SolicitudComponent extends BaseComponent implements OnInit, AfterViewInit {

  public lproductototal: any[];
  public ltipoproductototal: any = []; // Contien todos los tipos de productos de todos los modulos para evitar varias consultas a la base.
  public lproducto: SelectItem[] = [{ label: '...', value: null }];

  public ltipoproducto: SelectItem[] = [{ label: '...', value: null }];
  public lbasecalculo: SelectItem[] = [{ label: '...', value: null }];
  public ltipoinversion: SelectItem[] = [{ label: '...', value: null }];
  public lestadotitulo: SelectItem[] = [{ label: '...', value: null }];
  public ltestipoproducto: SelectItem[] = [{ label: '...', value: null }];
  public tasamaxima: number = 0;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TtesSolicitud', 'TTESSOLICITUD', true, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
    this.mcampos.fingreso = this.integerToDate(Number(this.appService.dtoServicios.mradicacion.fcontable) + 1);
    this.mcampos.camposfecha.fvencimiento = null;
    this.registro.femision = this.appService.dtoServicios.mradicacion.fcontable;
    this.registro.cmodulo = 11;
    this.registro.cpersona = 0;
    this.registro.firmadigital = true;
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
  }

  actualizar() {
    super.actualizar();
  }

  eliminar() {
    super.eliminar();
  }

  cancelar() {
    super.cancelar();
    this.ltipoproducto = [];
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************

  consultar() {
    // La consulta se hace desde el componente padre.
  }

  public crearDtoConsulta(): Consulta {
    const consulta = super.crearConsulta(this.entityBean, 'N', '', this.mfiltros, this.mfiltrosesp);
    consulta.cantidad = 100;
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  habilitarEdicion() {
    if (!this.validaFiltrosRequeridos()) {
      return false;
    }
    return super.habilitarEdicion();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);

  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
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
    const mfiltrosProd: any = { pk_cmodulo: 11, activo: true };
    const consultaProd = super.crearConsulta('TgenProducto', 'Y', 't.nombre', mfiltrosProd, null);
    consultaProd.cantidad = 50;
    this.addConsultaPorAlias('PRODUCTO', consultaProd);

    const mfiltrosTipoProd: any = { pk_cmodulo: 11, activo: true };
    const consultaTipoProd = super.crearConsulta('TgenTipoProducto', 'Y', 't.pk.ctipoproducto', mfiltrosTipoProd, {});
    consultaTipoProd.cantidad = 100;
    this.addConsultaPorAlias('TIPOPRODUCTO', consultaTipoProd);

    const consultaBaseCal = super.crearConsulta('TtesProducto', 'Y', 't.pk.cproducto', {}, {});
    consultaBaseCal.cantidad = 50;
    this.addConsultaPorAlias('TTESPRODUCTO', consultaBaseCal);

  }

  /**Manejo respuesta de consulta de catalogos. */
  private manejaRespuestaCatalogos(resp: any) {
    const msgs = [];
    if (resp.cod === 'OK') {
      this.llenaListaCatalogo(this.lproducto, resp.PRODUCTO, 'pk.cproducto');
      this.llenaListaCatalogo(this.ltipoproducto, resp.TIPOPRODUCTO, 'pk.ctipoproducto');
      this.ltipoproductototal = resp.TIPOPRODUCTO;
      this.llenarTtesProducto(resp.TTESPRODUCTO);
    }
    this.lconsulta = [];
  }

  llenarTtesProducto(resp: any) {
    this.lbasecalculo = []
    this.ltestipoproducto = resp;
    for (const i in this.ltestipoproducto) {
      if (this.ltestipoproducto.hasOwnProperty(i)) {
        const reg: any = this.ltestipoproducto[i];
        this.lbasecalculo.push({ label: reg.cbasecalculo, value: reg.cbasecalculo });
      }
    }

    this.registro.cbasecalculo = this.lbasecalculo[0].value;;
  }

  /**Manejo respuesta de ejecucion de login. */
  private manejaRespuestaDatosProducto(resp: any) {
    if (resp.cod === 'OK') {
      this.lproductototal = resp.PRODUCTO;
      this.ltipoproductototal = resp.TIPOPRODUCTO;

      this.llenarProducto();
    }
  }

  llenarProducto() {
    this.lproducto = [{ label: '...', value: null }];
    for (const i in this.lproductototal) {
      if (this.lproductototal.hasOwnProperty(i)) {
        const reg: any = this.lproductototal[i];
        this.lproducto.push({ label: reg.nombre, value: reg.pk.cproducto });
      }
    }
  }

  // Filtra tipos de productos asociados a un producto.
  public filtrarTipoProducto(cproducto: any) {
    this.ltipoproducto = [{ label: "...", value: null }];
    this.registro.ctipoproducto = null;
    for (const i in this.ltipoproductototal) {
      if (this.ltipoproductototal.hasOwnProperty(i)) {
        const reg: any = this.ltipoproductototal[i];
        if (reg.pk.cproducto === cproducto) {
          this.ltipoproducto.push({ label: reg.nombre, value: reg.pk.ctipoproducto });
        }
      }
    }

    if (this.ltipoproducto.length > 0) {
      this.registro.ctipoproducto = this.ltipoproducto[0].value;
      this.cambiarTipoProducto(this.ltipoproducto[0].value);
    }

  }
  cambiarTipoProducto(ctipoproducto: any) {
    let ttp: any;
    for (const i in this.ltipoproductototal) {
      if (this.ltipoproductototal.hasOwnProperty(i)) {
        const reg: any = this.ltipoproductototal[i];
        if (reg.pk.cproducto === this.registro.cproducto && reg.pk.ctipoproducto === ctipoproducto.value) {
          ttp = reg;
          break;
        }
      }
    }
    this.manejaProductoTesoreria(ttp);
  }

  private manejaProductoTesoreria(ttesproducto: any) {
    if (ttesproducto === undefined) {
      this.registro.ctipoproducto = null;
    }
    //this.registro.ctipoproducto = ttesproducto.pk.ctipoproducto;
    this.tasamaxima = ttesproducto.tasamaxima;
  }

}
