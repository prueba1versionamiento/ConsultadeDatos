import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { SelectItem } from 'primeng/api';


@Component({
  selector: 'app-evaluacions',
  templateUrl: 'variableescala.html',
  standalone: false
})
export class VariableEscalaComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;

  public ltipovinculacion: SelectItem[] = [{ label: '...', value: null }];

  public ldimension: SelectItem[] = [{ label: '...', value: null }];

  public lvariables: SelectItem[] = [{ label: '...', value: null }];

  public lproductos: SelectItem[] = [{ label: '...', value: null }];

  public lcondicionSocio: SelectItem[] = [{ label: '...', value: null }, { label: 'NUEVO', value: 1 }, { label: 'RECURRENTE', value: 0 }];
  listaVariables = [];
  registar = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcarVariableEscala', 'VARIABLEESCALA', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
    this.consultarCatalogos();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {

    if (this.estaVacio(this.mcampos.producto) || this.estaVacio(this.mcampos.producto.cproducto)) {
      this.mostrarMensajeError('DEBE SELECCIONAR UN PRODUCTO PARA AGREGAR UNA ESCALA A UNA VARIABLE ');

      return;
    }
    super.crearNuevo();
    this.registro.pk.cproducto = this.mcampos.producto.cproducto
    this.registro.cmodulo = this.mod;
    this.registar = true;
    this.registro.mdatos.cdetalletipovariable = "";
    this.registro.estado = true;
    this.registro.cusuariocreacion = this.appService.dtoServicios.mradicacion.cusuario;
    this.registro.fcreacion = new Date().getTime();

    this.mcampos.cdimension = null;
    this.mcampos.cvariable = null;
  }

  actualizar() {
    if (!this.registro.esnuevo) {
      this.registro.cusuarioactualizacion = this.appService.dtoServicios.mradicacion.cusuario;
      this.registro.factualizacion = new Date().getTime();
    }
    super.actualizar();
    this.registar = false;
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

    const consulta = super.crearConsulta("TcarProductoVariable j , " + this.entityBean, 'Y', 'j.orden, t.pk.orden', null, null);
    consulta.addSubquery('TcarVariable', 'nombre', 'nombre', 'i.pk = t.pk.cvariable ');
    consulta.addSubquery('TcarVariable', 'cdetalletipovariable', 'cdetalletipovariable', 'i.pk = t.pk.cvariable ');
    consulta.addSubquery('TcarProductoVariable', 'cdetalledimension', 'cdetalledimension', 'i.pk.cvariable = t.pk.cvariable and i.pk.cproducto = t.pk.cproducto ');

    consulta.addSubquery('TcarProductoVariable pv , TgenCatalogoDetalle   ', 'nombre', 'dimension', 'pv.pk.cvariable = t.pk.cvariable and pv.pk.cproducto = t.pk.cproducto and i.pk.ccatalogo= pv.ccatalogodimension and i.pk.cdetalle = pv.cdetalledimension');


    consulta.addFiltroEspecial("   j.pk.cvariable = t.pk.cvariable and j.pk.cproducto = t.pk.cproducto and     t.pk.cproducto =" + this.mcampos.producto.cproducto + "  and t.estado = true", '');

    consulta.cantidad = 100;
    this.addConsulta(consulta);
    return consulta;
  }

  consultarCatalogos(): any {
    const listaProductos = super.crearConsulta('TgenProducto', 'Y', 't.pk', null, { "t.activo =": 1, "t.pk.cmodulo = ": 7 });
    listaProductos.cantidad = 10;
    this.addConsultaCatalogos('LISTAPRODUCTOS', listaProductos, this.lproductos, super.llenaListaCatalogo, 'pk');


    const mfiltrosMetodo: any = { pk_ccatalogo: 800 };
    const consultaProf = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, mfiltrosMetodo);
    consultaProf.cantidad = 20;
    this.addConsultaCatalogos('LDIMENSION', consultaProf, this.ldimension, super.llenaListaCatalogo, 'pk.cdetalle');

    this.ejecutarConsultaCatalogos();

  }



  public fijarFiltrosConsulta() {
    this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    if (resp.cod !== 'OK') {
      return;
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

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
    if (resp.cod == 'OK') {

      this.consultar();
    }
  }



  listarVariable(event: any) {
    this.mcampos.cvariable = "";
    this.registro.mdatos.cdetalletipovariable = "";
    this.registro.valorcomparacion = null;
    this.registro.escalaminimo = null;
    this.registro.escalamaximo = null;

    const mfiltrosMetodo: any = { cdetalledimension: event.value, pk_cproducto: this.mcampos.producto.cproducto };
    const consultaProf = super.crearConsulta('TcarProductoVariable', 'Y', 't.pk.cvariable', null, null, mfiltrosMetodo);
    consultaProf.addSubquery('TcarVariable', 'nombre', 'nombre', 'i.pk = t.pk.cvariable');
    consultaProf.addSubquery('TcarVariable', 'cdetalletipovariable', 'cdetalletipovariable', 'i.pk = t.pk.cvariable ');
    consultaProf.addSubqueryPorSentencia('select max(c.pk.orden) from TcarVariableEscala c where c.cmodulo = t.pk.cmodulo and  c.pk.cvariable=t.pk.cvariable and c.pk.cproducto= t.pk.cproducto ', 'orden');

    consultaProf.cantidad = 30;
    this.addConsultaCatalogos('LVARIABLES', consultaProf, this.lvariables, super.llenaListaCatalogo, 'pk', this.componentehijo, true, 'mdatos.nombre');

    //this.addConsultaCatalogos('LVARIABLES', consultaProf, null, null, 'pk.ctipogarantia', this.componentehijo, true, 'mdatos.ntipogarantia');


    this.ejecutarConsultaCatalogos();
  }



  seleccionarVariable(event: any) {
    console.log(event.value);

    const variableFiltrado = this.listaVariables.find((v: any) =>
      v.pk.cmodulo == event.value.cmodulo &&
      v.pk.cproducto == event.value.cproducto &&
      v.pk.cvariable === event.value.cvariable);


    this.registro.pk.orden = (variableFiltrado.mdatos.orden + 1)
    this.registro.mdatos.nombre = variableFiltrado.mdatos.nombre
    this.registro.pk.cvariable = variableFiltrado.pk.cvariable
    this.registro.mdatos.cdetalletipovariable = variableFiltrado.mdatos.cdetalletipovariable;
  }

  postQueryCatalogos(resp) {
    if (!this.estaVacio(resp.LVARIABLES)) {
      this.listaVariables = resp.LVARIABLES;
    }
  }

}
