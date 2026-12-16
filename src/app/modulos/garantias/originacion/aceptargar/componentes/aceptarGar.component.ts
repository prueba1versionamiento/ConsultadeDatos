import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';

import { DatosGeneralesComponent } from '../tabs/datosgenerales/componentes/_datosGenerales.component';
import { OperacionGarComponent } from '../tabs/datosgenerales/componentes/_operacionGar.component';
import { CamposGarComponent } from '../tabs/datosgenerales/componentes/_camposGar.component';
import { AvaluoComponent } from '../tabs/avaluo/componentes/_avaluo.component';
import { LovOperacionGarComponent } from '../../../lov/operacion/componentes/lov.operacionGar.component';
import { OperacionVehiculoComponent } from '../tabs/datosgenerales/componentes/_operacionVehiculo.component';
import { SharedModule } from '../../../../../util/shared/shared.module';

@Component({
  selector: 'app-aceptar-gar',
  templateUrl: 'aceptarGar.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent, LovOperacionGarComponent, AvaluoComponent, OperacionVehiculoComponent, CamposGarComponent, OperacionGarComponent, DatosGeneralesComponent],
})
export class AceptarGarComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;

  @ViewChild(LovOperacionGarComponent, { static: false })
  private lovOperacion: LovOperacionGarComponent;

  @ViewChild(DatosGeneralesComponent, { static: true })
  datosGeneralesComponent: DatosGeneralesComponent;

  @ViewChild(OperacionGarComponent, { static: true })
  garComponent: OperacionGarComponent;

  @ViewChild(CamposGarComponent, { static: true })
  camposComponent: CamposGarComponent;

  @ViewChild(AvaluoComponent, { static: true })
  avaluo: AvaluoComponent;

  @ViewChild(OperacionVehiculoComponent, { static: true })
  opeGarVehiculoComponent: OperacionVehiculoComponent;

  // @ViewChild(InscripcionComponent, { static: true })
  // inscripcion: InscripcionComponent;


  private coperacion = 0;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'CREASOLICITUDINGRESO', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();

    this.avaluo.componenteprincipal = this.garComponent;
  }

  ngAfterViewInit() {
    // this.datosGeneralesComponent.formeditable = false;
    // this.datosGeneralesComponent.verificaValidacionForm = true;

    // this.datosGeneralesComponent.operaciongar.formeditable = false;
    this.datosGeneralesComponent.operaciongar.verificaValidacionForm = true;
    this.datosGeneralesComponent.operaciongar.formvalidado = false;

    this.avaluo.formeditable = false;
    this.avaluo.verificaValidacionForm = false;

    // this.inscripcion.formeditable = false;
    // this.inscripcion.verificaValidacionForm = false;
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

    const conSol = this.garComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.garComponent.alias, conSol);

    const conDatos = this.camposComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.camposComponent.alias, conDatos);

    const conAval = this.avaluo.crearDtoConsulta();
    this.addConsultaPorAlias(this.avaluo.alias, conAval);

    const conOpeVehiculo = this.opeGarVehiculoComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.opeGarVehiculoComponent.alias, conOpeVehiculo);

    // const conIns = this.inscripcion.crearDtoConsulta();
    // this.addConsultaPorAlias(this.inscripcion.alias, conIns);
  }

  private fijarFiltrosConsulta() {
    this.garComponent.mfiltros.pk = this.coperacion;
    this.garComponent.mfiltros.cpersona = this.mcampos.cpersona;
    this.garComponent.fijarFiltrosConsulta();

    this.camposComponent.mfiltros.pk_coperacion = this.coperacion;
    this.camposComponent.fijarFiltrosConsulta();

    this.avaluo.mfiltros.pk = this.coperacion;
    this.avaluo.fijarFiltrosConsulta();

    this.opeGarVehiculoComponent.mfiltros.pk = this.coperacion;
    this.opeGarVehiculoComponent.fijarFiltrosConsulta();

    // this.inscripcion.mfiltros.pk = this.coperacion;
    // this.inscripcion.fijarFiltrosConsulta();
  }

  validaFiltrosConsulta(): boolean {
    return this.garComponent.validaFiltrosRequeridos() && this.camposComponent.validaFiltrosRequeridos() &&
      this.opeGarVehiculoComponent.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    this.garComponent.postQuery(resp);
    this.camposComponent.postQuery(resp);
    this.avaluo.postQuery(resp);
    this.opeGarVehiculoComponent.postQuery(resp);
    // this.inscripcion.postQuery(resp);

    if (this.coperacion !== 0) {
      this.editable = false;
      this.opeGarVehiculoComponent.validacionVehiculo(this.garComponent.registro, this.garComponent.ltiposbien);
    }
  }

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    if (this.tran === '120' && this.mcampos.coperacion === undefined) {
      super.mostrarMensajeError('INGRESE EL NUMERO DE OPERACION');
      return;
    }
    if (!this.estaVacio(this.mcampos.coperacion)) {
      this.rqMantenimiento.coperacion = this.mcampos.coperacion;
    }

    if (this.tran === '2') {
      this.garComponent.selectRegistro(this.garComponent.registro);
      this.garComponent.registro.cestatus = 'ANU';
      this.garComponent.actualizar();
    }
    super.addMantenimientoPorAlias(this.garComponent.alias, this.garComponent.getMantenimiento(1));
    super.addMantenimientoPorAlias(this.camposComponent.alias, this.camposComponent.getMantenimiento(2));
    super.addMantenimientoPorAlias(this.avaluo.alias, this.avaluo.getMantenimiento(3));
    // super.addMantenimientoPorAlias(this.inscripcion.alias, this.inscripcion.getMantenimiento(4));
    if (!this.estaVacio(this.opeGarVehiculoComponent.registro.ctipogarantia)) {
      super.addMantenimientoPorAlias(this.opeGarVehiculoComponent.alias, this.opeGarVehiculoComponent.getMantenimiento(5));
    }

    if (this.tran === '2') {
      super.grabar({ multiplecommit: false });
    } else {
      super.grabar();
    }
  }

  public crearDtoMantenimiento() {
    // No existe para el padre
  }

  validaGrabar() {
    if (!this.estaVacio(this.opeGarVehiculoComponent.registro.ctipogarantia)) {
      return this.garComponent.validaGrabar() && this.camposComponent.validaGrabar() && this.avaluo.validaGrabar() && this.opeGarVehiculoComponent.validaGrabar();
    } else {
      return this.garComponent.validaGrabar() && this.camposComponent.validaGrabar() && this.avaluo.validaGrabar();
    }
  }

  public postCommit(resp: any) {
    this.garComponent.postCommit(resp, this.getDtoMantenimiento(this.garComponent.alias));
    this.camposComponent.postCommit(resp, this.getDtoMantenimiento(this.camposComponent.alias));
    this.avaluo.postCommit(resp, this.getDtoMantenimiento(this.avaluo.alias));
    // this.inscripcion.postCommit(resp, this.getDtoMantenimiento(this.inscripcion.alias));
    this.opeGarVehiculoComponent.postCommit(resp, this.getDtoMantenimiento(this.opeGarVehiculoComponent.alias));

    if (resp.cod === 'OK') {
      this.mcampos.coperacion = this.garComponent.registro.pk;
      this.coperacion = this.garComponent.registro.pk;
    }
  }

  /**Muestra lov de personas */
  mostrarLovPersona(): void {
    this.lovPersonas.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovPersonaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.cpersona = reg.registro.cpersona;
      this.mcampos.nombre = reg.registro.nombre;

      this.garComponent.registro.cpersona = reg.registro.cpersona;
      this.garComponent.mfiltros.cpersona = reg.registro.cpersona;
      this.avaluo.mcampos.cpersona = reg.registro.cpersona;
      // this.inscripcion.mcampos.cpersona = reg.registro.cpersona;

      this.coperacion = 0;
      this.mcampos.coperacion = null;

      this.lovOperacion.mfiltros.cpersona = this.mcampos.cpersona;
      this.mostrarLovOperacion();
    }
  }

  /**Muestra lov de operaciones de cartera. */
  mostrarLovOperacion(): void {
    if (this.mcampos.cpersona === undefined) {
      this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
      return;
    }
    this.lovOperacion.mfiltrosesp.cestatus = 'in (\'ING\')';
    this.lovOperacion.mfiltros.cpersona = this.mcampos.cpersona;
    this.lovOperacion.consultar();
    this.lovOperacion.showDialog();
  }

  /**Retorno de lov de operacion de cartera. */
  fijarLovOperacionSelec(reg: any): void {
    this.mcampos.coperacion = reg.registro.pk;
    this.coperacion = reg.registro.pk;
    this.consultar();
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const mfiltrosProd: any = { 'pk_cmodulo': 9 };
    const consultaProd = super.crearConsulta('TgenProducto', 'Y', 't.nombre', mfiltrosProd, {});
    consultaProd.cantidad = 100;
    this.addConsultaCatalogos('PRODUCTO', consultaProd, this.garComponent.lproducto, this.llenaListaProd, 'pk.cproducto', this.componentehijo, false);

    const mfiltrosTipoProd: any = { 'pk_cmodulo': 9 };
    const consultaTipoProd = super.crearConsulta('TgenTipoProducto', 'Y', 't.nombre', mfiltrosTipoProd, {});
    consultaTipoProd.cantidad = 100;
    this.addConsultaCatalogos('TIPOPRODUCTO', consultaTipoProd, this.garComponent.lproducto, this.llenarTipoProducto, '', this.componentehijo, false);

    const consultaTipogar = super.crearConsulta('TgarTipoGarantia', 'Y', 't.nombre', null, null);
    consultaTipogar.cantidad = 50;
    this.addConsultaCatalogos('TIPOGAR', consultaTipogar, this.garComponent.ltipogarantia, null, 'pk', this.componentehijo, false);

    const consultaTipoBean = super.crearConsulta('TgarTipoBien', 'Y', 't.nombre', null, null);
    consultaTipoBean.cantidad = 50;
    this.addConsultaCatalogos('TIPOBIEN', consultaTipoBean, null, this.llenaListaTipoBien, 'ctipobien', this.componentehijo, false);

    const consultaClasif = super.crearConsulta('TgarClasificacion', 'Y', 't.nombre', null, null);
    consultaClasif.cantidad = 50;
    this.addConsultaCatalogos('CLASIF', consultaClasif, this.garComponent.lclasificacion, super.llenaListaCatalogo, 'pk');

    const consultaTipoVehiculo = super.crearConsulta("TgarTipoVehiculos", "Y", "t.nombre", null, null);
    consultaTipoVehiculo.cantidad = 50;
    this.addConsultaCatalogos("TIPOVEHICULOS", consultaTipoVehiculo, this.opeGarVehiculoComponent.ltipovehiculo, super.llenaListaCatalogo, "pk");

    const consultaVehiculosMarca = super.crearConsulta("TgarVehiculosMarca", "Y", "t.nombre", null, null);
    consultaVehiculosMarca.cantidad = 100;
    this.addConsultaCatalogos("VEHICULOSMARCA", consultaVehiculosMarca, this.opeGarVehiculoComponent.lvehiculosmarcas, super.llenaListaCatalogo, "pk");

    const consultaVehiculoUso = super.crearConsulta("TgenCatalogoDetalle", "Y", "t.nombre", { pk_ccatalogo: 600 }, null);
    consultaVehiculoUso.cantidad = 50;
    this.addConsultaCatalogos("USOVEHICULO", consultaVehiculoUso, this.opeGarVehiculoComponent.lusovehiculo, super.llenaListaCatalogo, "pk.cdetalle");

    this.ejecutarConsultaCatalogos();
  }

  public llenaListaProd(pLista: any, pListaResp, campopk = 'pk', agregaRegistroVacio = true, componentehijo = null): any {
    super.llenaListaCatalogo(pLista, pListaResp, campopk, agregaRegistroVacio, componentehijo);
    componentehijo.garComponent.registro.cproducto = pLista[0].value;
  }

  public llenarTipoProducto(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
    componentehijo.garComponent.ltipoproductototal = pListaResp;
    componentehijo.garComponent.cambiarTipoProducto();
  }

  public llenaListaTipoBien(pLista: any, pListaResp, campopk = 'pk', agregaRegistroVacio = true, componentehijo = null): any {
    componentehijo.garComponent.ltiposbien = pListaResp;
    componentehijo.garComponent.cambiaTipoGarantia();
  }

  postQueryCatalogos(resp) {
    this.garComponent.ltipogarantia = [{ label: '...', value: null }];
    if (resp.TIPOGAR) {
      for (const tipogar of resp.TIPOGAR) {
        this.garComponent.ltipogarantia.push({ label: '(' + tipogar.pk + ') ' + tipogar.nombre, value: tipogar.pk });
      }
    }
    if (resp.TIPOVEHICULOS) {
      this.opeGarVehiculoComponent.ltipovehiculototal = resp.TIPOVEHICULOS;
    }
  }
}
