import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { OblPerfilBandaComponent } from './_obl.perfilBanda.component';
import { SelectItem } from 'primeng/api';
import { environment } from 'src/environments/environment';
import { PerfilProductoSaldoComponent } from './_obl.perfilProductoSaldo.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-car-perfiles-cont',
  templateUrl: 'obl.perfilesContables.html',
  standalone: true,
  imports: [SharedModule, OblPerfilBandaComponent, PerfilProductoSaldoComponent],
})
export class OblPerfilesContablesComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(OblPerfilBandaComponent, { static: true })
  perfilBanda: OblPerfilBandaComponent;

  @ViewChild(PerfilProductoSaldoComponent, { static: true })
  perfilProductosaldo: PerfilProductoSaldoComponent;

  public lproducto: SelectItem[] = [{ label: '...', value: null }];
  public ltipoproductototal: any = [];
  public ltipoproducto: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'CREATESPERFILESCONTABLES', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    // this.perfilBanda.componenteprincipal = this.componentehijo;
    super.init(this.formFiltros);
    this.perfilBanda.mfiltros.pk_cmodulo = 42;
    this.consultarCatalogos();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
  }

  actualizar() {
  }

  eliminar() {
  }

  cancelar() {
  }

  public selectRegistro(registro: any) {
  }

  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta() {
    this.fijarFiltrosConsulta();
    // Consulta datos.
    const conPerfilBanda = this.perfilBanda.crearDtoConsulta();
    this.addConsultaPorAlias(this.perfilBanda.alias, conPerfilBanda);

    const conPerfilProductoBanda = this.perfilProductosaldo.crearDtoConsulta();
    this.addConsultaPorAlias(this.perfilProductosaldo.alias, conPerfilProductoBanda);
  }

  private fijarFiltrosConsulta() {
    this.perfilBanda.fijarFiltrosConsulta();
    this.perfilProductosaldo.fijarFiltrosConsulta();
  }

  validaFiltrosConsulta(): boolean {
    return this.validaFiltrosRequeridos && this.perfilBanda.validaFiltrosRequeridos() && this.perfilProductosaldo.validaFiltrosRequeridos();
  }

  public postQuery(resp: any) {
    this.perfilBanda.postQuery(resp);
    this.perfilProductosaldo.postQuery(resp);
  }

  grabar(): void {
    this.lmantenimiento = [];
    super.addMantenimientoPorAlias(this.perfilBanda.alias, this.perfilBanda.getMantenimiento(1));
    super.addMantenimientoPorAlias(this.perfilProductosaldo.alias, this.perfilProductosaldo.getMantenimiento(2));
    super.grabar();
  }

  public crearDtoMantenimiento() {
    // No existe en el padre
  }

  public postCommit(resp: any) {
    this.perfilBanda.postCommitEntityBean(resp, this.getDtoMantenimiento(this.perfilBanda.alias));
    this.perfilProductosaldo.postCommitEntityBean(resp, this.getDtoMantenimiento(this.perfilProductosaldo.alias));
  }

  consultarCatalogos() {
    this.limpiarMensajes();
    this.lconsulta = []
    this.llenarConsultarCatalogos();

    this.appService.dtoServicios.ejecutarConsultaRest(this.getRequestConsulta('C'), { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe(
        resp => {
          this.manejaRespuestaCatalogos(resp);
        },
        error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        })
  }

  llenarConsultarCatalogos(): any {
    const mfiltrosProd: any = { pk_cmodulo: 42, activo: true };
    const consultaProd = super.crearConsulta('TgenProducto', 'Y', 't.nombre', mfiltrosProd, null);
    consultaProd.cantidad = 50;
    this.addConsultaPorAlias('PRODUCTO', consultaProd);

    const mfiltrosTipoProd: any = { pk_cmodulo: 42, activo: true };
    const consultaTipoProd = super.crearConsulta('TgenTipoProducto', 'Y', 't.pk.ctipoproducto', mfiltrosTipoProd, {});
    consultaTipoProd.cantidad = 100;
    this.addConsultaPorAlias('TIPOPRODUCTO', consultaTipoProd);
  }


  /**Manejo respuesta de consulta de catalogos. */
  private manejaRespuestaCatalogos(resp: any) {
    if (resp.cod === 'OK') {
      this.llenaListaCatalogo(this.lproducto, resp.PRODUCTO, 'pk.cproducto');
      this.ltipoproductototal = resp.TIPOPRODUCTO;
    }
    this.lconsulta = [];
  }

  cambiarTipoProducto(event: any): any {
    if (this.mfiltros.pk_cproducto === undefined || this.mfiltros.pk_cproducto === null) {
      this.limpiar();
      return;
    }
    this.fijarListaTipoProducto(Number(event.value));
  }

  limpiar() {
    this.ltipoproducto = [];
    this.mfiltros.pk_ctipoproducto = null;
    this.consultar();
  }

  fijarListaTipoProducto(cproducto: any) {
    this.ltipoproducto = [];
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
    componentehijo.mostrar(null);
    componentehijo.consultar();
  }

  mostrar(event: any): any {
    if (this.mfiltros.pk_cproducto === undefined || this.mfiltros.pk_ctipoproducto === null) {
      return;
    }
    this.perfilBanda.mfiltros.pk_cmodulo = 42;
    this.perfilBanda.mfiltros.pk_cproducto = this.mfiltros.pk_cproducto;
    this.perfilBanda.mfiltros.pk_ctipoproducto = this.mfiltros.pk_ctipoproducto;

    this.perfilProductosaldo.mfiltros.pk_cmodulo = 42;
    this.perfilProductosaldo.mfiltros.pk_cproducto = this.mfiltros.pk_cproducto;
    this.perfilProductosaldo.mfiltros.pk_ctipoproducto = this.mfiltros.pk_ctipoproducto;

    this.consultar();
  }
}
