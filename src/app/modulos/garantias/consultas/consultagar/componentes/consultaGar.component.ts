import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';

import { LovOperacionGarComponent } from '../../../lov/operacion/componentes/lov.operacionGar.component';
import { DatosGeneralesComponent } from '@cima/modulos/garantias/originacion/ingresogar/tabs/datosgenerales/componentes/_datosGenerales.component';
import { OperacionGarComponent } from '@cima/modulos/garantias/originacion/ingresogar/tabs/datosgenerales/componentes/_operacionGar.component';
import { CamposGarComponent } from '@cima/modulos/garantias/originacion/ingresogar/tabs/datosgenerales/componentes/_camposGar.component';
import { AvaluoComponent } from '@cima/modulos/garantias/originacion/ingresoaval/tabs/avaluo/componentes/_avaluo.component';
import { OperacionesGarantiaComponent } from '../submodulos/operacionesgarantia/componentes/_operacionesGarantia.component';
import { OperacionVehiculoComponent } from '@cima/modulos/garantias/originacion/ingresogar/tabs/datosgenerales/componentes/_operacionVehiculo.component';
import { SharedModule } from '../../../../../util/shared/shared.module';

@Component({
  selector: 'app-consulta-gar',
  templateUrl: 'consultaGar.html',
  standalone: true,
  imports: [SharedModule,
    LovPersonasComponent, LovOperacionGarComponent, AvaluoComponent, OperacionesGarantiaComponent, OperacionVehiculoComponent, CamposGarComponent, OperacionGarComponent, DatosGeneralesComponent],

})
export class ConsultaGarComponent extends BaseComponent implements OnInit, AfterViewInit {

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

  @ViewChild(OperacionesGarantiaComponent, { static: true })
  operagionesGar: OperacionesGarantiaComponent;

  @ViewChild(OperacionVehiculoComponent, { static: true })
  opeGarVehiculoComponent: OperacionVehiculoComponent;

  private coperacion = 0;

  constructor(router: Router, appService: AppService, public route: ActivatedRoute) {
    super(router, appService, 'ABSTRACT', 'CONSULTAGARANTIA', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    this.consultarCatalogos();
    super.init(this.formFiltros, this.route);

    this.avaluo.componenteprincipal = this.garComponent;
  }

  ngAfterViewInit() {
    this.datosGeneralesComponent.formeditable = false;
    this.datosGeneralesComponent.verificaValidacionForm = false;

    this.datosGeneralesComponent.operaciongar.formeditable = false;
    this.datosGeneralesComponent.operaciongar.verificaValidacionForm = false;

    this.avaluo.formeditable = false;
    this.avaluo.verificaValidacionForm = false;

    this.route['queryParams'].subscribe((p: any) => {
      if (!this.esTabActual()) {
        return;
      }
      if (!this.estaVacio(p.coperacion)) {
        this.coperacion = p.coperacion;
        this.mcampos.coperacion = p.coperacion;
        this.mcampos.cpersona = p.cpersona;
        this.mcampos.nombre = p.npersona;
        this.consultar();
      }
    });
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

    const conOperns = this.operagionesGar.crearDtoConsulta();
    this.addConsultaPorAlias(this.operagionesGar.alias, conOperns);

    const conOpeVehiculo = this.opeGarVehiculoComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.opeGarVehiculoComponent.alias, conOpeVehiculo);
  }

  private fijarFiltrosConsulta() {
    this.garComponent.mfiltros.pk = this.coperacion;
    this.garComponent.mfiltros.cpersona = this.mcampos.cpersona;
    this.garComponent.fijarFiltrosConsulta();

    this.camposComponent.mfiltros.pk_coperacion = this.coperacion;
    this.camposComponent.fijarFiltrosConsulta();

    this.avaluo.mfiltros.pk = this.coperacion;
    this.avaluo.fijarFiltrosConsulta();

    this.operagionesGar.mfiltros.pk_coperaciongarantia = this.coperacion;
    this.operagionesGar.fijarFiltrosConsulta();

    this.opeGarVehiculoComponent.mfiltros.pk = this.coperacion;
    this.opeGarVehiculoComponent.fijarFiltrosConsulta();
  }

  validaFiltrosConsulta(): boolean {
    return this.garComponent.validaFiltrosRequeridos() && this.camposComponent.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    this.garComponent.postQuery(resp);
    this.camposComponent.postQuery(resp);
    this.avaluo.postQuery(resp);
    this.operagionesGar.postQuery(resp);
    this.opeGarVehiculoComponent.postQuery(resp);

    if (this.coperacion !== 0) {
      this.editable = false;
      this.opeGarVehiculoComponent.validacionVehiculo(this.garComponent.registro, this.garComponent.ltiposbien);
    }
  }

  grabar(): void {
  }

  public crearDtoMantenimiento() {
    // No existe para el padre
  }

  public postCommit(resp: any) {

  }

  mostrarLovPersona(): void {
    this.lovPersonas.showDialog();
  }

  fijarLovPersonaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.cpersona = reg.registro.cpersona;
      this.mcampos.nombre = reg.registro.nombre;

      this.garComponent.registro.cpersona = reg.registro.cpersona;
      this.garComponent.mfiltros.cpersona = reg.registro.cpersona;
      this.avaluo.mcampos.cpersona = reg.registro.cpersona;

      this.coperacion = 0;
      this.mcampos.coperacion = null;

      this.lovOperacion.mfiltros.cpersona = this.mcampos.cpersona;
      this.mostrarLovOperacion();
    }
  }

  mostrarLovOperacion(): void {
    if (this.mcampos.cpersona === undefined) {
      this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
      return;
    }
    // this.lovOperacion.mfiltrosesp.cestatus = 'not in (\'ING\')';
    this.lovOperacion.mfiltros.cpersona = this.mcampos.cpersona;
    this.lovOperacion.consultar();
    this.lovOperacion.showDialog();
  }

  fijarLovOperacionSelec(reg: any): void {
    this.mcampos.coperacion = reg.registro.pk;
    this.coperacion = reg.registro.pk;
    this.datosGeneralesComponent.mcampos.terceracpersona = reg.registro.mdatos.ctercerapersona;
    this.datosGeneralesComponent.mcampos.nombre = reg.registro.mdatos.ntercerapersona;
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
    this.addConsultaCatalogos('TIPOGAR', consultaTipogar, this.garComponent.ltipogarantia, super.llenaListaCatalogo, 'pk', this.componentehijo, false);

    const consultaTipoBean = super.crearConsulta('TgarTipoBien', 'Y', 't.nombre', null, null);
    consultaTipoBean.cantidad = 50;
    this.addConsultaCatalogos('TIPOBIEN', consultaTipoBean, null, this.llenaListaTipoBien, 'ctipobien', this.componentehijo, false);

    const consultaClasif = super.crearConsulta('TgarClasificacion', 'Y', 't.nombre', null, null);
    consultaClasif.cantidad = 50;
    this.addConsultaCatalogos('CLASIF', consultaClasif, this.garComponent.lclasificacion, super.llenaListaCatalogo, 'pk');

    const consultaEstOpe = super.crearConsulta('TcarEstatus', 'Y', 't.nombre', null, null);
    consultaEstOpe.cantidad = 50;
    this.addConsultaCatalogos('ESTADOSOPE', consultaEstOpe, this.operagionesGar.lestadosope, super.llenaListaCatalogo, 'pk');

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
    this.garComponent.ltipogarantia = [{ label: "...", value: null }];
    if (resp.TIPOGAR) {
      for (const tipogar of resp.TIPOGAR) {
        this.garComponent.ltipogarantia.push({
          label: "(" + tipogar.pk + ") " + tipogar.nombre,
          value: tipogar.pk,
        });
      }
    }
    if (resp.TIPOVEHICULOS) {
      this.opeGarVehiculoComponent.ltipovehiculototal = resp.TIPOVEHICULOS;
    }
  }

}
