import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { filter } from 'rxjs/operators';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-producto-tasas-segmento',
  templateUrl: 'productoTasasSegmento.html',
  standalone: true,
  imports: [SharedModule],
})
export class ProductoTasasSegmentoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public lmoneda: SelectItem[] = [{ label: '...', value: null }];
  public lsaldo: SelectItem[] = [{ label: '...', value: null }];
  public ltasareferencial: SelectItem[] = [{ label: '...', value: null }];
  public lproducto: SelectItem[] = [{ label: '...', value: null }];
  public ltipoproductototal: any[] = [];
  public ltipoproducto: SelectItem[] = [{ label: '...', value: null }];
  public ltipocreditototal: any[] = [];
  public ltipocredito: SelectItem[] = [{ label: '...', value: null }];
  public lgrupotipocredito: SelectItem[] = [{ label: '...', value: null }];

  public estipocredito: boolean = false;
  public esgrupotipocredito: boolean = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcarProductoTasasSegmento', 'PRODUCTOTASASSEGMENTO', false, true);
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

  // fija el tipo de credito o grupo tipo de credito
  private fijarTipos() {
    const [tipo] = this.ltipoproductototal.filter(o => (o.pk.cproducto == this.mfiltros.pk_cproducto && o.pk.ctipoproducto == this.mfiltros.pk_ctipoproducto));
    if (!this.estaVacio(tipo)) {
      this.estipocredito = false;
      this.esgrupotipocredito = false;

      if (tipo.mdatos.ctipocredito != null) {
        this.estipocredito = true;
        this.fijarTipoCredito(tipo.mdatos.ctipocredito);
      }
      if (tipo.mdatos.cgrupotipocredito != null) {
        this.esgrupotipocredito = true;
        this.fijarTipoCreditoPorGrupo(tipo.mdatos.cgrupotipocredito);
      }
    }
  }

  private fijarTipoCreditoPorGrupo(cgrupotipocredito: string) {
    this.ltipocredito = this.ltipocreditototal.filter(o => (o.cgrupotipocredito == cgrupotipocredito)).map(o => { return { value: o.pk, label: o.nombre } });
  }

  private fijarTipoCredito(ctipocredito: string) {
    this.ltipocredito = this.ltipocreditototal.filter(o => (o.pk == ctipocredito)).map(o => { return { value: o.pk, label: o.nombre } })
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
    this.fijarTipos();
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
    consulta.addSubquery('TgenTipoCredito', 'nombre', 'ntipocredito', 'i.pk = t.pk.ctipocredito');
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
    consultaTipoProd.addSubquery('TcarProducto', 'ctipocredito', 'ctipocredito', 'i.pk.cmodulo = t.pk.cmodulo and i.pk.cproducto = t.pk.cproducto and i.pk.ctipoproducto = t.pk.ctipoproducto');
    consultaTipoProd.addSubquery('TcarProducto', 'cgrupotipocredito', 'cgrupotipocredito', 'i.pk.cmodulo = t.pk.cmodulo and i.pk.cproducto = t.pk.cproducto and i.pk.ctipoproducto = t.pk.ctipoproducto');
    consultaTipoProd.cantidad = 100;
    this.addConsultaCatalogos('TIPOPRODUCTO', consultaTipoProd, this.ltipoproductototal, this.llenaTipoProducto, null, this.componentehijo);

    const conBaseConComp = super.crearConsulta('TgenTipoCredito', 'Y', 't.nombre', {}, {});
    consultaTipoProd.cantidad = 100;
    this.addConsultaCatalogos('TIPOCREDITO', conBaseConComp, this.ltipocredito, this.llenaListaTipoCredito, 'pk', this.componentehijo);

    const conGrpTipoCredito = super.crearConsulta('TgenGrupoTipoCredito', 'Y', 't.nombre', {}, {});
    conGrpTipoCredito.cantidad = 50;
    this.addConsultaCatalogos('GRPCREDITO', conGrpTipoCredito, this.lgrupotipocredito, super.llenaListaCatalogo, 'pk');

    this.ejecutarConsultaCatalogos();

  }

  public llenaListaTipoCredito(pLista: any, pListaResp, campopk = 'pk', agregaRegistroVacio = true, componentehijo = null): any {
    componentehijo.ltipocreditototal = pListaResp;
    super.llenaListaCatalogo(pLista, pListaResp, campopk, agregaRegistroVacio, componentehijo);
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
