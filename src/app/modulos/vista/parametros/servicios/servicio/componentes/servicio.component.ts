import { SelectItem } from 'primeng/api';
import { LovServicioCategoriaComponent } from './../../../../lov/serviciocategoria/componentes/lov.servicioCategoria.component';
import { LovEmpresaProveedoraComponent } from './../../../../lov/empresaproveedora/componentes/lov.empresaProveedora.component';
import { LovServicioConceptoComponent } from '@cima/modulos/vista/lov/sevicioconceptomf/componentes/lov.servicioConcepto.component';

import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-servicio-emp',
  templateUrl: 'servicio.html',
  standalone: true,
  imports: [SharedModule, LovServicioConceptoComponent, LovEmpresaProveedoraComponent, LovServicioCategoriaComponent]
})
export class ServiciosEmpresaComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('lovsericioconp', { static: false })
  private lovServicioComponent: LovServicioConceptoComponent;

  @ViewChild('lovempresaproov', { static: false })
  private lovEmpresaProveedora: LovEmpresaProveedoraComponent;

  @ViewChild('loveserviciocat', { static: false })
  private lovServicioCategoria: LovServicioCategoriaComponent;



  public lfrecuencia: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TvisServicio', 'SERVICIO', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultar();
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
    const consulta = super.crearConsulta('TvisServicio', 'Y', 't.cempresa', this.mfiltros, this.mfiltrosesp);
    consulta.cantidad = 20;
    consulta.addSubquery('TvisEmpresaProveedora', 'cpersona', 'cpersona', 'i.pk = t.cempresa');
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'nempresa', 'i.pk.cpersona = (select e.cpersona from TvisEmpresaProveedora e where e.pk = t.cempresa)');
    consulta.addSubquery('TvisServicioConceptoMf', 'nombre', 'nombremf', 'i.pk = t.cconcepto');
    consulta.addSubquery('TvisServicioConceptoMf', 'codigomf', 'codigomf', 'i.pk = t.cconcepto');
    consulta.addSubquery('TvisServicioCategoria', 'nombre', 'nombrebce', 'i.pk = t.ccategoria');
    consulta.addSubquery('TvisServicioCategoria', 'codigobce', 'codigobce', 'i.pk = t.ccategoria');
    consulta.addSubquery('TgenFrecuencia', 'nombre', 'nfrecuencia', 'i.pk = t.cfrecuecia');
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

  /**Muestra lov de servicio conceptos */
  mostrarLovServicioConcepto(): void {
    this.lovServicioComponent.showDialog();
  }

  /**Retorno de lov servicio conceptos. */
  fijarLovServicioConceptoSelect(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cconcepto = reg.registro.pk;
      this.registro.mdatos.nombremf = reg.registro.nombre;
      this.registro.mdatos.codigomf = reg.registro.codigomf;
    }
  }

  /**Muestra lov de empresas proveedoras */
  mostrarLovEmpresaProveedora(): void {
    this.lovEmpresaProveedora.showDialog();
  }

  /**Retorno de lov empresas proveedoras. */
  fijarEmpresaProveedoraSelect(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cempresa = reg.registro.pk;
      this.registro.mdatos.nempresa = reg.registro.mdatos.nempresa;
      this.registro.mdatos.ctipoempresa = reg.registro.ctipoempresa;
    }
  }

  /**Muestra lov de servicio categoria */
  mostrarLovServicioCategoria(): void {
    this.lovServicioCategoria.showDialog();
  }

  /**Retorno de lov servicio categoria. */
  fijarServicioCategoriaSelect(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.ccategoria = reg.registro.pk;
      this.registro.mdatos.nombrebce = reg.registro.nombre;
      this.registro.mdatos.codigobce = reg.registro.codigobce;
    }
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();
    const cMotinv = super.crearConsulta('TgenFrecuencia', 'Y', 't.pk', {}, {});
    cMotinv.cantidad = 100;
    this.addConsultaCatalogos('TGENFRECUENCIA', cMotinv, this.lfrecuencia, super.llenaListaCatalogo, 'pk');
    this.ejecutarConsultaCatalogos();
  }
}
