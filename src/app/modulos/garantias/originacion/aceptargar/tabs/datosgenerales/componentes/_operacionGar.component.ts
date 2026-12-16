import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovCantonesComponent } from '../../../../../../generales/lov/cantones/componentes/lov.cantones.component';
import { LovPaisesComponent } from '../../../../../../generales/lov/paises/componentes/lov.paises.component';
import { LovProvinciasComponent } from '../../../../../../generales/lov/provincias/componentes/lov.provincias.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-operacion-gar',
  template: `<app-lov-paises (eventoCliente)=fijarLovPaisesSelec($event)></app-lov-paises>
             <app-lov-provincias (eventoCliente)=fijarLovProvinciasSelec($event)></app-lov-provincias>
             <app-lov-cantones (eventoCliente)=fijarLovCantonesSelec($event)></app-lov-cantones>`,
  standalone: true,
  imports: [SharedModule, LovCantonesComponent, LovPaisesComponent, LovProvinciasComponent]
})
export class OperacionGarComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild(LovPaisesComponent, { static: false })
  private lovPaises: LovPaisesComponent;

  @ViewChild(LovProvinciasComponent, { static: false })
  private lovProvincias: LovProvinciasComponent;

  @ViewChild(LovCantonesComponent, { static: false })
  private lovCantones: LovCantonesComponent;

  public lproducto: SelectItem[] = [{ label: '...', value: null }];

  public ltipoproducto: SelectItem[] = [{ label: '...', value: null }];

  public ltipoproductototal: any = [];

  public ltipogarantia: SelectItem[] = [{ label: '...', value: null }];

  public ltiposbien = [];

  public ltipobien: SelectItem[] = [{ label: '...', value: null }];

  public lclasificacion: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TgarOperacion', 'TGAROPERACION', true, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
    this.mcampos.camposfecha.fvencimiento = null;
    this.mcampos.camposfecha.finscripcion = null;
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.cmodulo = 9;
    this.registro.cmoneda = 'USD';
  }

  actualizar() {
    super.actualizar();
  }

  eliminar() {
    super.eliminar();
  }

  cancelar() {
    super.cancelar();
    if (this.registro.cproducto !== undefined && this.registro.cproducto !== null) {
      this.fijarListaTipoProducto(this.registro.cproducto);
    }
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {

  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'N', 't.pk', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TperPersonaDetalle', 'identificacion', 'identificacion', 'i.pk.cpersona = t.cpersona and i.pk.ccompania = t.ccompania ');
    consulta.addSubquery('TgenPais', 'nombre', 'npais', 'i.pk = t.cpais');
    consulta.addSubquery('TgenProvincia', 'nombre', 'nprovincia', 'i.pk.cpais = t.cpais and i.pk.cpprovincia=t.cpprovincia');
    consulta.addSubquery('TgenCanton', 'nombre', 'ncanton', 'i.pk.cpais = t.cpais and i.pk.cpprovincia=t.cpprovincia and i.pk.ccanton=t.ccanton');
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {

  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
  }

  habilitarEdicion() {
    if (this.estaVacio(this.mfiltros.cpersona)) {
      this.mostrarMensajeError('PERSONA REQUERIDA');
      return false;
    }
    if (!this.validaFiltrosRequeridos()) {
      return false;
    }
    return super.habilitarEdicion();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);

    this.formvalidado = false;

    if (this.mfiltros.pk !== 0) {
      this.fijarListaTipoProducto(this.registro.cproducto);
      this.fijarListaTipoBien(this.registro.ctipogarantia);
    }

  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {

  }

  validaGrabar() {
    return super.validaGrabar('NO HA REALIZADADO LA VALIDACIÓN DEL FORMULARIO[DATOS GENERAL]');
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  /**
   * Consuta informacion del producto de cartera.
   */
  public cambiarTipoProducto(): any {
    if (this.registro.cproducto === undefined || this.registro.cproducto === null) {
      this.registro.ctipoproducto = null;
      return;
    }
    this.fijarListaTipoProducto(Number(this.registro.cproducto));
    if (this.ltipoproducto.length === 0) {
      this.registro.ctipoproducto = null;
      return;
    }
    this.registro.ctipoproducto = this.ltipoproducto[0].value;
  }

  fijarListaTipoProducto(cproducto: any) {
    if (this.ltipoproducto.length > 1) {
      this.ltipoproducto = [{ label: '...', value: null }];
    }

    for (const i in this.ltipoproductototal) {
      if (this.ltipoproductototal.hasOwnProperty(i)) {
        const reg: any = this.ltipoproductototal[i];
        if (reg !== undefined && reg.value !== null && reg.pk.cproducto === Number(cproducto)) {
          this.ltipoproducto.push({ label: reg.nombre, value: reg.pk.ctipoproducto });
        }
      }
    }
  }

  cambiaTipoGarantia() {
    if (this.registro.ctipogarantia === undefined || this.registro.ctipogarantia === null) {
      this.registro.ctipobien = null;
      return;
    }
    this.fijarListaTipoBien(this.registro.ctipogarantia);
    if (this.ltipogarantia.length === 0) {
      this.registro.ctipobien = null;
      return;
    }
    this.registro.ctipobien = this.ltipobien[0].value;
  }

  fijarListaTipoBien(ctipogarantia: string) {
    while (this.ltipobien.length > 0) {
      this.ltipobien.pop();
    }
    this.ltiposbien.filter((item: any) => item.pk.ctipogarantia === ctipogarantia && item.activo).forEach((item: any) => {
      this.ltipobien.push({ label: item.nombre, value: item.pk.ctipobien });
    });
  }

  /**Muestra lov de paises */
  mostrarLovPaises(): void {
    this.lovPaises.mfiltros.pk = 'EC';
    this.lovPaises.consultar();
    this.lovPaises.showDialog();
  }

  /**Retorno de lov de paises. */
  fijarLovPaisesSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cpais = reg.registro.pk;
      this.registro.mdatos.npais = reg.registro.nombre;

      this.registro.cpprovincia = null;
      this.registro.mdatos.nprovincia = null;
      this.registro.ccanton = null;
      this.registro.mdatos.ncanton = null;
      this.mostrarLovProvincias();
    }
  }

  /**Muestra lov de provincias */
  mostrarLovProvincias(): void {
    if (this.estaVacio(this.registro.cpais)) {
      this.mostrarMensajeError('PAÍS REQUERIDO');
      return;
    }
    this.lovProvincias.mfiltros.pk_cpais = this.registro.cpais;
    this.lovProvincias.consultar();
    this.lovProvincias.showDialog();
  }

  /**Retorno de lov de provincias. */
  fijarLovProvinciasSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cpprovincia = reg.registro.pk.cpprovincia;
      this.registro.mdatos.nprovincia = reg.registro.nombre;

      this.registro.ccanton = null;
      this.registro.mdatos.ncanton = null;
      this.mostrarLovCantones();
    }
  }

  /**Muestra lov de cantones */
  mostrarLovCantones(): void {
    if (this.estaVacio(this.registro.cpais)) {
      this.mostrarMensajeError('PAÍS REQUERIDO');
      return;
    }
    if (this.estaVacio(this.registro.cpprovincia)) {
      this.mostrarMensajeError('PROVINCIA REQUERIDO');
      return;
    }
    this.lovCantones.mfiltros.pk_cpais = this.registro.cpais;
    this.lovCantones.mfiltros.pk_cpprovincia = this.registro.cpprovincia;
    this.lovCantones.consultar();
    this.lovCantones.showDialog();
  }

  /**Retorno de lov de cantones. */
  fijarLovCantonesSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.ccanton = reg.registro.pk.ccanton;
      this.registro.mdatos.ncanton = reg.registro.nombre;
    }
  }

}
