import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-tasas-producto',
  templateUrl: 'tasasProducto.html',
  standalone: true,
  imports: [SharedModule],
})
export class TasasProductoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public lmoneda: SelectItem[] = [{ label: '...', value: null }];
  public lsaldo: SelectItem[] = [{ label: '...', value: null }];
  public ltasareferencial: SelectItem[] = [{ label: '...', value: null }];
  public lproducto: SelectItem[] = [{ label: '...', value: null }];
  public ltipoproductototal: any = [];
  public ltipoproducto: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcarProductoTasas', 'PRODUCTOTASAS', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    if (this.estaVacio(this.mfiltros.pk_ctipoproducto)) {
      this.mostrarMensajeError('TIPO DE PRODUCTO REQUERIDO');
      return;
    }
    super.crearNuevo();
    this.registro.optlock = 0;
    this.registro.pk.cmodulo = 7;
    this.registro.pk.cproducto = this.mfiltros.pk_cproducto;
    this.registro.pk.ctipoproducto = this.mfiltros.pk_ctipoproducto;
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

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  public crearDtoConsulta() {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cproducto', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenTipoProducto', 'nombre', 'nnombre', 'i.pk.cmodulo = 7 and i.pk.cproducto = t.pk.cproducto and i.pk.ctipoproducto = t.pk.ctipoproducto');
    consulta.addSubquery('TgenMoneda', 'nombre', 'nmoneda', 'i.pk = t.pk.cmoneda');
    consulta.addSubquery('TmonSaldo', 'nombre', 'nsaldo', 'i.cmodulo = 7 and i.pk = t.pk.csaldo');
    consulta.addSubquery('TgenTasareferencial', 'nombre', 'ntasa', 'i.pk.cmoneda = t.pk.cmoneda and i.pk.ctasareferencial = t.ctasareferencial');
    consulta.addSubquery('TgenTasareferencial', 'tasa', 'ntasabase', 'i.pk.cmoneda = t.pk.cmoneda and i.pk.ctasareferencial = t.ctasareferencial');
    consulta.cantidad = 50;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }

  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {

    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();

    // para adicionar otros entity bean super.addMantenimientoPorAlias('alias',mantenimiento);  pude ser de otros componentes
    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }

  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();

    const consultaTasaRef = super.crearConsulta('TgenTasareferencial', 'Y', 't.nombre', null, null);
    consultaTasaRef.cantidad = 50;
    this.addConsultaCatalogos('TASAREFERENCIAL', consultaTasaRef, this.ltasareferencial, super.llenaListaCatalogo, 'pk.ctasareferencial');

    const conModMoneda = super.crearConsulta('TgenMoneda', 'Y', 't.nombre', null, null);
    this.addConsultaCatalogos('MONEDA', conModMoneda, this.lmoneda, super.llenaListaCatalogo);

    const conModSaldo = super.crearConsulta('TmonSaldo', 'Y', 't.nombre', { cmodulo: 7 }, null);
    conModSaldo.cantidad = 1000;
    this.addConsultaCatalogos('SALDO', conModSaldo, this.lsaldo, super.llenaListaCatalogo);

    const consultaProd = super.crearConsulta('TgenProducto', 'Y', 't.nombre', { pk_cmodulo: 7 }, {});
    consultaProd.cantidad = 50;
    this.addConsultaCatalogos('PRODUCTO', consultaProd, this.lproducto, super.llenaListaCatalogo, 'pk.cproducto');

    const consultaTipoProd = super.crearConsulta('TgenTipoProducto', 'Y', 't.nombre', { pk_cmodulo: 7 }, {});
    consultaTipoProd.cantidad = 100;
    this.addConsultaCatalogos('TIPOPRODUCTO', consultaTipoProd, this.ltipoproductototal, this.llenaTipoProducto, null, this.componentehijo);
    this.ejecutarConsultaCatalogos();

  }

  public llenaTipoProducto(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null, campoetiqueta = null): any {
    componentehijo.ltipoproductototal = pListaResp;
  }

  cambiarTipoProducto(event: any): any {
    if (this.mfiltros.pk_cproducto === undefined || this.mfiltros.pk_cproducto === null) {
      this.mfiltros.pk_cproducto = null;
      this.mfiltros.pk_ctipoproducto = null;
      this.consultar();
      return;
    }
    this.fijarListaTipoProducto(event.value);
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

    this.mfiltros.pk_ctipoproducto = null;
    if (this.ltipoproducto.length <= 0) {
      this.ltipoproducto.push({ label: '...', value: null });
    } else {
      this.mfiltros.pk_ctipoproducto = this.ltipoproducto[0].value;
    }
    this.consultar();
  }


}
