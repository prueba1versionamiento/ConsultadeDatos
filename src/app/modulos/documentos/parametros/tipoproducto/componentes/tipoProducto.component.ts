import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import { SelectItem } from 'primeng/api';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-doc-tipoproducto',
  templateUrl: 'tipoProducto.html',
  standalone: false
})
export class DocTipoProductoComponent extends BaseComponent implements OnInit, AfterViewInit {

  public lmodelo = []; // Contien todos los tipos de productos de todos los modulos para evitar varias consultas a la base.
  public ltipodocumento: SelectItem[] = [{ label: '...', value: null }];
  public ltipodocumentototal = [];

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TdocTipoProducto', 'TDOCTIPOPRODUCTO', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();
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
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.orden', this.mfiltros, this.mfiltrosesp);
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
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

  // Filtra tipos de productos asociados a un producto.
  public filtrarTipoDocumento(cmodelo: any) {
    const ltipoproductoaux = [];
    this.ltipodocumento = [];
    for (const i in this.ltipodocumentototal) {
      if (this.ltipodocumentototal.hasOwnProperty(i)) {
        const registro: any = this.ltipodocumentototal[i];
        if (registro.pk.cmodelo === cmodelo) {
          ltipoproductoaux.push(registro);
        }
      }
    }
    this.llenaListaCatalogo(this.ltipodocumento, ltipoproductoaux, 'pk.ctipodocumento');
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
    this.lconsulta = [];

    const consultaProd = super.crearConsulta('TdocModelo', 'Y', 't.nombre', {}, {});
    consultaProd.cantidad = 50;
    this.addConsultaPorAlias('MODELO', consultaProd);

    const consultaTipoProd = super.crearConsulta('TdocTipoDocumento', 'Y', 't.nombre', {}, {});
    consultaTipoProd.cantidad = 500;
    this.addConsultaPorAlias('TIPODOCUMENTO', consultaTipoProd);

    this.ejecutarConsultaCatalogos();
  }

  /**Manejo respuesta de consulta de catalogos. */
  private manejaRespuestaCatalogos(resp: any) {
    const msgs = [];
    if (resp.cod === 'OK') {
      this.llenaListaCatalogo(this.lmodelo, resp.MODELO);
      this.ltipodocumentototal = resp.TIPODOCUMENTO;
    }
    this.lconsulta = [];
  }


}
