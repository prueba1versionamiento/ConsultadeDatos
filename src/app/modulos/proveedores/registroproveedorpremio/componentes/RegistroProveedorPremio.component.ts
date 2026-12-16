import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { CatalogoDetalleComponent } from '../../../generales/catalogos/componentes/_catalogoDetalle.component';

import { PersonaJuridicaComponent } from './_personaJuridica.component';
import { PersonaDetalleComponent } from './_personaDetalle.component';
import { InformacionGeneralComponent } from './_informacionGeneral.component';
import { PersonaProveedorComponent } from './_personaProveedor.component';
import { LovProveedoresComponent } from '../../lov/proveedores/componentes/lov.proveedores.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-proveedor-jur',
  templateUrl: 'proveedorJuridico.html',
  standalone: true,
  imports: [SharedModule, PersonaJuridicaComponent, PersonaDetalleComponent, InformacionGeneralComponent, PersonaProveedorComponent, LovProveedoresComponent],
})
export class RegistroProveedorPremioComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(PersonaJuridicaComponent, { static: true })
  perJuridica: PersonaJuridicaComponent;

  @ViewChild(PersonaProveedorComponent, { static: true })
  perProveedor: PersonaProveedorComponent;

  @ViewChild(PersonaDetalleComponent, { static: true })
  perDetalle: PersonaDetalleComponent;

  @ViewChild(InformacionGeneralComponent, { static: true })
  infGeneral: InformacionGeneralComponent;


  // @ViewChild(InformacionFinancieraComponent, { static: true })
  // informacionFinancieraComponent: InformacionFinancieraComponent;

  // @ViewChild(PersonaRefComercialComponent, { static: true })
  // personaRefComercialComponent: PersonaRefComercialComponent;

  @ViewChild(LovProveedoresComponent, { static: false })
  private lovProveedores: LovProveedoresComponent;

  private catalogoDetalle: CatalogoDetalleComponent;



  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'CREANATURALES', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
    this.consultarCatalogos();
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
    if (this.estaVacio(this.mcampos.cpersona)) {
      this.mostrarMensajeError('PERSONA REQUERIDA');
      return;
    }
    this.crearDtoConsulta();
    super.consultar();
  }

  consultarAnterior() {
  }

  consultarSiguiente() {
  }

  public crearDtoConsulta() {
    this.fijarFiltrosConsulta();
    // Consulta datos.
    const conPersonaJuridica = this.perJuridica.crearDtoConsulta();
    this.addConsultaPorAlias(this.perJuridica.alias, conPersonaJuridica);

    const conPerProveedor = this.perProveedor.crearDtoConsulta();
    this.addConsultaPorAlias(this.perProveedor.alias, conPerProveedor);

    const conPersonaDetalle = this.perDetalle.crearDtoConsulta();
    this.addConsultaPorAlias(this.perDetalle.alias, conPersonaDetalle);

    // const conPersonaRefComercial = this.personaRefComercialComponent.crearDtoConsulta();
    // this.addConsultaPorAlias(this.personaRefComercialComponent.alias, conPersonaRefComercial);

    // const conInfFinanciera = this.informacionFinancieraComponent.crearDtoConsulta();
    // this.addConsultaPorAlias(this.informacionFinancieraComponent.alias, conInfFinanciera);


  }

  private fijarFiltrosConsulta() {
    this.perJuridica.fijarFiltrosConsulta();
    this.perProveedor.fijarFiltrosConsulta();
    this.perDetalle.fijarFiltrosConsulta();
    // this.personaRefComercialComponent.fijarFiltrosConsulta();

    // this.informacionFinancieraComponent.fijarFiltrosConsulta();
  }

  validaFiltrosConsulta(): boolean {
    return this.perJuridica.validaFiltrosRequeridos() && this.perProveedor.validaFiltrosRequeridos()
      && this.perDetalle.validaFiltrosRequeridos()
      // && this.personaRefComercialComponent.validaFiltrosRequeridos() && this.informacionFinancieraComponent.validaFiltrosRequeridos()
      ;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    this.perJuridica.postQuery(resp);
    this.perProveedor.postQuery(resp);
    this.perDetalle.postQuery(resp);
    // this.personaRefComercialComponent.postQuery(resp);
    // this.informacionFinancieraComponent.postQuery(resp);
  }

  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.rqMantenimiento.ctransaccion = 41;
    this.lmantenimiento = []; // Encerar Mantenimiento
    super.addMantenimientoPorAlias(this.perJuridica.alias, this.perJuridica.getMantenimiento(1));
    super.addMantenimientoPorAlias(this.perProveedor.alias, this.perProveedor.getMantenimiento(2));
    super.addMantenimientoPorAlias(this.perDetalle.alias, this.perDetalle.getMantenimiento(3));
    // super.addMantenimientoPorAlias(this.personaRefComercialComponent.alias, this.personaRefComercialComponent.getMantenimiento(5));
    // super.addMantenimientoPorAlias(this.informacionFinancieraComponent.alias, this.informacionFinancieraComponent.getMantenimiento(8));

    this.rqMantenimiento.c_pk_cpersona = this.perDetalle.registro.pk.cpersona;

    // para adicionar otros entity bean super.addMantenimientoPorAlias('alias',mantenimiento);  pude ser de otros componentes
    super.grabar();
  }

  public crearDtoMantenimiento() {
    // No existe para el padre
  }

  validaGrabar() {
    return this.perJuridica.validaGrabar() && this.perProveedor.validaGrabar() && this.perDetalle.validaGrabar()
      // && this.personaRefComercialComponent.validaGrabar() && this.informacionFinancieraComponent.validaGrabar()
      ;
  }

  public postCommit(resp: any) {
    this.perJuridica.postCommitEntityBean(resp, this.getDtoMantenimiento(this.perJuridica.alias));
    this.perProveedor.postCommitEntityBean(resp, this.getDtoMantenimiento(this.perProveedor.alias));
    this.perDetalle.postCommitEntityBean(resp, this.getDtoMantenimiento(this.perDetalle.alias));
    // this.personaRefComercialComponent.postCommitEntityBean(resp, this.getDtoMantenimiento(this.personaRefComercialComponent.alias));
    // this.informacionFinancieraComponent.postCommitEntityBean(resp, this.getDtoMantenimiento(this.informacionFinancieraComponent.alias));
  }

  mostrarLovProveedores(): void {
    this.lovProveedores.isValidaProveedor = false;
    this.lovProveedores.mfiltros.tipodepersona = 'J';
    this.lovProveedores.showDialog();
  }

  fijarLovProveedores(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.cpersona = reg.registro.cpersona;
      this.mcampos.npersona = reg.registro.nombre;

      this.perJuridica.mfiltros.pk_cpersona = reg.registro.cpersona;
      this.perProveedor.mfiltros.pk_cpersona = reg.registro.cpersona;
      this.perDetalle.mfiltros.pk_cpersona = reg.registro.cpersona;
      // this.personaRefComercialComponent.mfiltros.pk_cpersona = reg.registro.cpersona;
      // this.informacionFinancieraComponent.mfiltros.pk_cpersona = reg.registro.cpersona;

      this.consultar();
    }
  }

  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();
    this.catalogoDetalle = new CatalogoDetalleComponent(this.router, this.appService);

    this.catalogoDetalle.mfiltros.pk_ccatalogo = 7;
    this.catalogoDetalle.mfiltrosesp.pk_cdetalle = 'in(\'R\')';
    const conTipIdentificaicon = this.catalogoDetalle.crearDtoConsulta();
    this.addConsultaCatalogos('TIPOIDENT', conTipIdentificaicon, this.perDetalle.ltipoidentificacion, super.llenaListaCatalogo, 'pk.cdetalle');

    const mfiltrosTipoPorov: any = { 'pk_ccatalogo': 1020 };
    const consTipoProv = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', mfiltrosTipoPorov, {});
    consTipoProv.cantidad = 50;
    this.addConsultaCatalogos('TIPOPROVEEDOR', consTipoProv, this.perProveedor.ltipoproveedor, super.llenaListaCatalogo, 'pk.cdetalle');

    this.ejecutarConsultaCatalogos();
  }

}
