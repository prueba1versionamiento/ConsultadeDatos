import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';

import { CatalogoPadreComponent } from './_catalogoPadre.component';
import { CatalogoDetalleComponent } from './_catalogoDetalle.component';
import { LovCatalogosPorModuloComponent } from '../../../generales/lov/catalogospormodulo/componentes/lov.catalogos.component';
import { SharedModule } from '@cima/util/shared/shared.module';
@Component({
  selector: 'app-catalogos',
  templateUrl: 'catalogos.html',
  standalone: true,
  imports: [SharedModule, LovCatalogosPorModuloComponent, CatalogoDetalleComponent, CatalogoPadreComponent]
})
export class CatalogosComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(CatalogoPadreComponent, { static: false })
  catalogoPadreComponent: CatalogoPadreComponent;

  @ViewChild(CatalogoDetalleComponent, { static: false })
  catalogoDetalleComponent: CatalogoDetalleComponent;

  @ViewChild(LovCatalogosPorModuloComponent, { static: false })
  private lovCatalogos: LovCatalogosPorModuloComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'MANTUSUARIO', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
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
    const conCatalogoPadre = this.catalogoPadreComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.catalogoPadreComponent.alias, conCatalogoPadre);

    const conCatalogoDetalle = this.catalogoDetalleComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.catalogoDetalleComponent.alias, conCatalogoDetalle);
  }

  private fijarFiltrosConsulta() {
    this.catalogoPadreComponent.fijarFiltrosConsulta();
    this.catalogoDetalleComponent.fijarFiltrosConsulta();
  }

  validaFiltrosConsulta(): boolean {
    return this.catalogoPadreComponent.validaFiltrosRequeridos() && this.catalogoDetalleComponent.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    this.catalogoPadreComponent.postQueryEntityBean(resp);
    this.catalogoDetalleComponent.postQueryEntityBean(resp);
  }

  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    super.addMantenimientoPorAlias(this.catalogoPadreComponent.alias, this.catalogoPadreComponent.getMantenimiento(1));
    super.addMantenimientoPorAlias(this.catalogoDetalleComponent.alias, this.catalogoDetalleComponent.getMantenimiento(2, false, 'TgenCatalogo', 'pk', 'pk.ccatalogo'));

    // para adicionar otros entity bean super.addMantenimientoPorAlias('alias',mantenimiento);  pude ser de otros componentes
    super.grabar();
  }

  validaGrabar() {
    return this.catalogoPadreComponent.validaGrabar() && this.catalogoDetalleComponent.validaGrabar();
  }

  public crearDtoMantenimiento() {
    // No existe para el padre
  }

  public postCommit(resp: any) {
    this.catalogoPadreComponent.postCommitEntityBean(resp, this.getDtoMantenimiento(this.catalogoPadreComponent.alias));
    this.catalogoDetalleComponent.postCommitEntityBean(resp, this.getDtoMantenimiento(this.catalogoDetalleComponent.alias));

    if (resp.cod === 'OK' && this.estaVacio(this.mcampos.pk)) {
      this.mcampos.pk = this.catalogoPadreComponent.registro.pk;
      this.mcampos.ncatalogo = this.catalogoPadreComponent.registro.nombre;
      this.catalogoPadreComponent.mfiltros.pk = this.catalogoPadreComponent.registro.pk;
      this.catalogoDetalleComponent.mfiltros.pk_ccatalogo = this.catalogoPadreComponent.registro.pk;
    }
  }


  /**Muestra lov de catalogos */
  mostrarLovCatalogos(): void {
    this.lovCatalogos.showDialog();
  }

  /**Retorno de lov de catalogos. */
  fijarLovCatalogosSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.pk = reg.registro.pk;
      this.mcampos.ncatalogo = reg.registro.nombre;
      this.catalogoPadreComponent.mfiltros.pk = reg.registro.pk;
      this.catalogoDetalleComponent.mfiltros.pk_ccatalogo = reg.registro.pk;

      this.consultar();
    }
  }

}
