import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-estatus',
  templateUrl: 'vistaReportes.html',
  standalone: true,
  imports: [SharedModule]
})
export class VistaReportesComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public ltipodocumentos: SelectItem[] = [{ label: '...', value: null }];
  public ltipoproducto: SelectItem[] = [{ label: '...', value: null }];
  public lproducto: SelectItem[] = [{ label: '...', value: null }];
  public lreporte: SelectItem[] = [{ label: '...', value: null }];
  public ltotalprod: any[];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TvisProductoDocumento', 'TVISPRODUCTODOCUMENTO', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
    this.consultarCatalogos();
  }

  crearNuevo() {
    super.crearNuevo();
  }

  actualizar() {
    if (this.registro.esnuevo) {
      this.registro.pk.cmodulo = 5;
    }
    super.actualizar();
  }

  eliminar() {
    super.eliminar();
  }

  cancelar() {
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    this.filtrarTipoProducto(registro.pk.cproducto);
    super.selectRegistro(registro);
  }
  public ejecutarCons(event) {
    this.consultar();
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TvisTipoProductoDocumento', 'nombre', 'ntipodocumento', 'i.pk = t.pk.ctipo');
    consulta.addSubquery('TgenReporte', 'nombre', 'nreporte', 'i.pk = t.creporte and i.cmodulo = 5 and i.essubreporte = 0');
    consulta.cantidad = 20;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
    this.mfiltros.pk_cmodulo = 5;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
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


  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consTipoDocumento = super.crearConsulta('TvisTipoProductoDocumento', 'Y', 't.pk', {}, {});
    consTipoDocumento.cantidad = 500;
    this.addConsultaCatalogos('TIPODOCUMENTOSPRODUCTO', consTipoDocumento, this.ltipodocumentos, super.llenaListaCatalogo, 'pk');

    const cProd = super.crearConsulta('TgenProducto', 'Y', 't.nombre', { pk_cmodulo: 5 }, {});
    cProd.cantidad = 100;
    this.addConsultaCatalogos('PRODUCTO', cProd, this.lproducto, super.llenaListaCatalogo, 'pk.cproducto');

    let filtroReporte: any = {};
    filtroReporte.cmodulo = 5;
    filtroReporte.essubreporte = 0;

    const creporte = super.crearConsulta('TgenReporte', 'Y', 't.nombre', filtroReporte, {});
    creporte.cantidad = 100;
    this.addConsultaCatalogos('TGENREPORTE', creporte, this.lreporte, super.llenaListaCatalogo, 'pk');

    const cTipoProd = super.crearConsulta('TgenTipoProducto', 'Y', 't.nombre', { pk_cmodulo: 5 }, {});
    cTipoProd.cantidad = 500;
    this.addConsultaCatalogos('TIPOPRODUCTO', cTipoProd, null, null);

    this.ejecutarConsultaCatalogos();
  }



  postQueryCatalogos(resp: any) {
    if (resp.cod == 'OK') {
      const data = resp.TIPOPRODUCTO;
      if (data) {
        this.ltotalprod = resp.TIPOPRODUCTO;
      }
    }
  }

  public filtrarTipoProducto(cproducto: any) {
    const ltipoproductoaux = [];
    this.ltipoproducto = [{ label: '...', value: null }];;
    for (const i in this.ltotalprod) {
      if (this.ltotalprod.hasOwnProperty(i)) {
        const registro: any = this.ltotalprod[i];
        if (registro.pk.cproducto === cproducto) {
          ltipoproductoaux.push(registro);
        }
      }
    }
    this.llenaListaCatalogo(this.ltipoproducto, ltipoproductoaux, 'pk.ctipoproducto');
  }


  fijarNombre(event: any, reg: any) {
    const elementoEncontrado = this.ltipodocumentos.find(item => item.value == event.value);
    reg.mdatos.ntipodocumento = elementoEncontrado.label;
  }


  fijarNombreReporte(event: any, reg: any) {
    const elementoEncontrado = this.lreporte.find(item => item.value == event.value);
    reg.mdatos.nreporte = elementoEncontrado.label;
  }
}
