import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-remesadoras',
  templateUrl: 'remesadoras.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent],
})
export class RemesadorasComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('pconsulta', { static: false })
  private lovPersonas: LovPersonasComponent;

  @ViewChild('pcrear', { static: false })
  private lovPersonasCrear: LovPersonasComponent;

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];

  public lagenciastotal: any = [];

  public lagencias: SelectItem[] = [{ label: '...', value: null }];

  public ltipoempresa: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcajGiroRemesadora', 'EMPRESADORA', false, false);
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
    if (this.registro.pagos === true) {
      this.registro.ccompania = this.appService.dtoServicios.mradicacion.ccompania;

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
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona = t.pk');
    consulta.addSubquery('TperPersonaDetalle', 'identificacion', 'identificacion', 'i.pk.cpersona = t.pk');
    consulta.cantidad = 20;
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
    if (this.registro.activo === undefined) {
      this.registro.activo = 0;
    }

    if (this.registro.pagos === false) {
      this.registro.csucursalregistropago = null;
      this.registro.cagenciaregistropago = null;
    }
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

  /**Muestra lov de personas */
  mostrarLovPersonas(): void {
    this.lovPersonas.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovPersonaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltros.pk = reg.registro.cpersona;
      this.mcampos.npersona = reg.registro.nombre;
      this.mcampos.identificacion = reg.registro.identificacion;
      this.consultar();
    }
  }

  /**Muestra lov de personas */
  mostrarLovPersonasCreaEmpresa(): void {
    this.lovPersonasCrear.mfiltros.tipodepersona = 'J';
    this.lovPersonasCrear.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovPersonaSelecCreaEmpresa(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.mdatos.npersona = reg.registro.nombre;
      this.registro.mdatos.identificacion = reg.registro.identificacion;
      this.registro.pk = reg.registro.cpersona;
    }
  }

  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();

    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
    consultaSucursal.cantidad = 50;
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, this.llenarSucursales, 'pk.csucursal', this.componentehijo, false);

    const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
    consultaAgencia.cantidad = 500;
    this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);
    this.ejecutarConsultaCatalogos();
  }
  public cambiarSucursal(event: any) {
    this.fijarListaAgencias(Number(event.value));
  }


  public llenarSucursales(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
    componente.llenaListaCatalogo(pLista, pListaResp, campopk, agregaRegistroVacio);
    componente.llenaListaCatalogo(componente.lsucursales, pListaResp, campopk, agregaRegistroVacio);
  }

  public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
    componente.lagenciastotal = pListaResp;
    componente.registro.csucursal = componente.lsucursales[0].value;
    componente.fijarListaAgencias(componente.lsucursales[0].value);

    componente.lagenciastotal = pListaResp;
    const csucursal = componente.lsucursales[0].value;
    componente.fijarListaAgencias(csucursal);

    componente.registro.csucursal = csucursal;
    componente.registro.cagencia = 1;  // por default la agencia es uno ya que no se muestra en la pantalla.
  }

  fijarListaAgencias(csucursal: any) {
    this.lagencias = [];
    this.lagencias.push({ label: '...', value: null });
    for (const i in this.lagenciastotal) {
      if (this.lagenciastotal.hasOwnProperty(i)) {
        const reg: any = this.lagenciastotal[i];
        if (reg !== undefined && reg.value !== null && reg.pk.csucursal === Number(csucursal)) {
          this.lagencias.push({ label: reg.nombre, value: reg.pk.cagencia });
        }
      }
    }
  }

  cambiaAgencia(cagencia: any) {
    this.registro.cagencia = cagencia;
    this.mcampos.csucursal = this.registro.csucursal;
    this.mcampos.nsucursal = this.obtenerEtiqueta(this.registro.csucursal, this.lsucursales);
    this.mcampos.cagencia = this.registro.cagencia;
    this.mcampos.nagencia = this.obtenerEtiqueta(this.registro.cagencia, this.lagencias);
  }






}
