import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ModulosComponent } from '../../../generales/modulos/componentes/modulos.component';
import { ProductoComponent } from '../../producto/componentes/producto.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-tipoproducto',
  templateUrl: 'tipoproducto.html',
  standalone: true,
  imports: [SharedModule]
})
export class TipoProductoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;
  public lmodulos: SelectItem[] = [{ label: '...', value: null }];
  public lproductototal = []; // Contien todos los productos de todos los modulos para evitar varias consultas a la base.
  public lproducto: SelectItem[] = [{ label: '...', value: null }];
  private consultaproducto = true;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TgenTipoProducto', 'TIPOPRODUCTO', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
    const modulos = new ModulosComponent(this.router, this.appService);
    const consultamodulo = modulos.crearDtoConsulta();
    this.addConsultaPorAlias(modulos.alias, consultamodulo);

    const producto = new ProductoComponent(this.router, this.appService);
    const consultaproducto = producto.crearDtoConsulta();
    this.addConsultaPorAlias(producto.alias, consultaproducto);

    this.consultar();
  }

  crearNuevo() {
    if (this.mfiltros.pk_cmodulo === undefined) {
      super.mostrarMensajeError('SELECCIONE UN MÓDULO PARA CREAR UN PRODUCTO');
    }
    super.crearNuevo();
    this.registro.optlock = 0;
    this.registro.pk.cmodulo = this.mfiltros.pk_cmodulo;
    this.registro.pk.cproducto = this.mfiltros.pk_cproducto;
  }

  actualizar() {
    super.actualizar();
  }

  eliminar() {
    super.eliminar();
  }

  cancelar() {
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }
  public ejecutarCons(event) {
    this.consultar();
  }
  // Inicia CONSULTA *********************
  consultar() {
    if (!this.consultaproducto) {
      this.crearDtoConsulta();
    }
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.nombre', this.mfiltros, this.mfiltrosesp);
    consulta.cantidad = 500;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    if (this.consultaproducto) {
      // llena lista de modulos.
      this.llenaListaCatalogo(this.lmodulos, resp.MODULO, 'pk');
      this.lproductototal = resp.PRODUCTO;
      this.mfiltros.pk_cmodulo = resp.MODULO[0].pk;
      this.consultaproducto = false;
      this.filtrarProducto(this.mfiltros.pk_cmodulo);
    } else {
      super.postQueryEntityBean(resp);
    }

  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }

  public llenaListaModulos(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
    super.llenaListaCatalogo(pLista, pListaResp, campopk, false, componentehijo);
    componentehijo.mfiltros.pk_cmodulo = pLista[0].value;
    componentehijo.consultar();
  }

  // Filtra productos asociados a un modulo.
  public filtrarProducto(cmodulo: any) {
    const lproductoxmodulo = [];
    this.lproducto = [];
    for (const i in this.lproductototal) {
      if (this.lproductototal.hasOwnProperty(i)) {
        const registro: any = this.lproductototal[i];
        if (registro.pk.cmodulo === cmodulo) {
          lproductoxmodulo.push(registro);
        }
      }
    }
    this.llenaListaCatalogo(this.lproducto, lproductoxmodulo, 'pk.cproducto');
    this.mfiltros.pk_cproducto = null;
    if (lproductoxmodulo.length > 0) {
      this.mfiltros.pk_cproducto = lproductoxmodulo[0].pk.cproducto;
      this.consultar();
    }
  }

}
