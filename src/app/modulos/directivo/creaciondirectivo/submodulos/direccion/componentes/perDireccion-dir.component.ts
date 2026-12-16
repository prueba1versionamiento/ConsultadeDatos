import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';

import { LovPaisesComponent } from '@cima/modulos/generales/lov/paises/componentes/lov.paises.component';
import { LovProvinciasComponent } from '@cima/modulos/generales/lov/provincias/componentes/lov.provincias.component';
import { LovCantonesComponent } from '@cima/modulos/generales/lov/cantones/componentes/lov.cantones.component';
import { LovParroquiasComponent } from '@cima/modulos/generales/lov/parroquias/componentes/lov.parroquias.component';
import { LovCiudadesComponent } from '@cima/modulos/generales/lov/ciudades/componentes/lov.ciudades.component';
import { LovMapaComponent } from '@cima/modulos/geografico/util/lov/mapa/componentes/lov.mapa.component';

import { Message } from '@cima/libreria/Message';
import { SharedModule } from '@cima/util/shared/shared.module';
import { PerDireccionGeoDirectivoComponent } from './perDireccionGeo-dir.component';

@Component({
  selector: 'app-directivo-direccion',
  templateUrl: 'perdirecciondir.html',
  standalone: true,
  imports: [SharedModule, LovPaisesComponent, LovProvinciasComponent,
    LovCantonesComponent, LovParroquiasComponent, LovCiudadesComponent, LovMapaComponent, PerDireccionGeoDirectivoComponent],
})
export class PerDireccionDirectivoComponent extends BaseComponent implements OnInit, AfterViewInit {
  @ViewChild(LovPaisesComponent, { static: false })
  private lovPaises: LovPaisesComponent;

  @ViewChild(LovProvinciasComponent, { static: false })
  private lovProvincias: LovProvinciasComponent;

  @ViewChild(LovCantonesComponent, { static: false })
  private lovCantones: LovCantonesComponent;

  @ViewChild(LovParroquiasComponent, { static: false })
  private lovParroquias: LovParroquiasComponent;

  @ViewChild(LovCiudadesComponent, { static: false })
  private lovCiudades: LovCiudadesComponent;

  @ViewChild(LovMapaComponent, { static: false })
  private lovMapa: LovMapaComponent;

  public ltipodireccion: SelectItem[] = [{ label: '...', value: null }];

  public msgserror: Message[];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TperPersonaDireccion', 'DIRECCION', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
    this.llenarTipoDireccion();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.optlock = 0;
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.registro.tipodireccionccatalogo = 9;
  }

  actualizar() {
    if (!this.validarDireccionPrincipal()) {
      return;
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

  // Inicia CONSULTA *********************
  consultar() {
    //    this.crearDtoConsulta();
    //    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.direccion', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenPais', 'nombre', 'npais', 'i.pk = t.cpais');
    consulta.addSubquery('TgenProvincia', 'nombre', 'nprovincia', 'i.pk.cpais = t.cpais and i.pk.cpprovincia=t.cpprovincia');
    consulta.addSubquery('TgenCanton', 'nombre', 'ncanton', 'i.pk.cpais = t.cpais and i.pk.cpprovincia=t.cpprovincia and i.pk.ccanton=t.ccanton');
    consulta.addSubquery('TgenParroquia', 'nombre', 'nparroquia', 'i.pk.cpais = t.cpais and i.pk.cpprovincia=t.cpprovincia and i.pk.ccanton=t.ccanton and i.pk.cparroquia=t.cparroquia');
    consulta.addSubquery('TgenCiudad', 'nombre', 'nciudad', 'i.pk.cpais = t.cpais and i.pk.cpprovincia=t.cpprovincia and i.pk.ccanton=t.ccanton and i.pk.cciudad=t.cciudad');
    this.addConsulta(consulta);
    return consulta;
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
      this.registro.cparroquia = null;
      this.registro.mdatos.nparroquia = null;
      this.registro.cciudad = null;
      this.registro.mdatos.nciudad = null;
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
      this.registro.cparroquia = null;
      this.registro.mdatos.nparroquia = null;
      this.registro.cciudad = null;
      this.registro.mdatos.nciudad = null;
      this.mostrarLovCantones();
      this.generarcodigo();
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

      this.registro.cparroquia = null;
      this.registro.mdatos.nparroquia = null;
      this.registro.cciudad = null;
      this.registro.mdatos.nciudad = null;
      this.mostrarLovParroquias();
      this.generarcodigo();
    }
  }

  /**Muestra lov de parroquias */
  mostrarLovParroquias(): void {
    if (this.estaVacio(this.registro.cpais)) {
      this.mostrarMensajeError('PAÍS REQUERIDO');
      return;
    }
    if (this.estaVacio(this.registro.cpprovincia)) {
      this.mostrarMensajeError('PROVINCIA REQUERIDO');
      return;
    }
    if (this.estaVacio(this.registro.ccanton)) {
      this.mostrarMensajeError('CANTÓN REQUERIDO');
      return;
    }
    this.lovParroquias.mfiltros.pk_cpais = this.registro.cpais;
    this.lovParroquias.mfiltros.pk_cpprovincia = this.registro.cpprovincia;
    this.lovParroquias.mfiltros.pk_ccanton = this.registro.ccanton;
    this.lovParroquias.consultar();
    this.lovParroquias.showDialog();
  }

  /**Retorno de lov de parroquias. */
  fijarLovParroquiasSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cparroquia = reg.registro.pk.cparroquia;
      this.registro.mdatos.nparroquia = reg.registro.nombre;
      this.mostrarLovCiudades();
      this.generarcodigo();
    }
  }

  /**Muestra lov de ciudades */
  mostrarLovCiudades(): void {
    if (this.estaVacio(this.registro.cpais)) {
      this.mostrarMensajeError('PAÍS REQUERIDO');
      return;
    }
    if (this.estaVacio(this.registro.cpprovincia)) {
      this.mostrarMensajeError('PROVINCIA REQUERIDO');
      return;
    }
    if (this.estaVacio(this.registro.ccanton)) {
      this.mostrarMensajeError('CANTÓN REQUERIDO');
      return;
    }
    this.lovCiudades.mfiltros.pk_cpais = this.registro.cpais;
    this.lovCiudades.mfiltros.pk_cpprovincia = this.registro.cpprovincia;
    this.lovCiudades.mfiltros.pk_ccanton = this.registro.ccanton;
    this.lovCiudades.consultar();
    this.lovCiudades.showDialog();
  }

  /**Retorno de lov de ciudades. */
  fijarLovCiudadesSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cciudad = reg.registro.pk.cciudad;
      this.registro.mdatos.nciudad = reg.registro.nombre;
    }
  }

  mostrarLovMapa(): void {
    this.lovMapa.showDialog();
  }

  fijarLovMapa(data: any): void {
    if (data.registro !== undefined) {
      this.registro.geom = data.registro.geom_srid;
      if (!this.estaVacio(data.registro.direccion)) {
        this.registro.direccion = data.registro.direccion;
      }
    }
  }

  llenarTipoDireccion() {
    this.ltipodireccion = [];
    this.ltipodireccion.push({ label: '...', value: null });
    this.ltipodireccion.push({ label: 'DOMICILIO', value: '1' });
    this.ltipodireccion.push({ label: 'OFICINA', value: '2' });
  }

  validarDireccionPrincipal(): boolean {
    let cantidad = 0;
    if (!this.existe(this.registro) && this.registro.principal) {
      cantidad++;
    }
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const reg: any = this.lregistros[i];
        if (reg !== undefined && reg.principal) {
          cantidad++;
        }
      }
    }
    if (cantidad === 0) {
      super.mostrarMensajeError('INGRESE UNA DIRECCIÓN PRINCIPAL');
      return false;
    }
    if (cantidad > 1) {
      super.mostrarMensajeError('UNICAMENTE SE PERMITE UNA DIRECCIÓN PRINCIPAL');
      return false;
    }
    return true;
  }

  public generarcodigo() {
    const cprovincia = (this.estaVacio(this.registro.cpprovincia)) ? '' : this.registro.cpprovincia;
    const ccanton = (this.estaVacio(this.registro.ccanton)) ? '' : this.registro.ccanton;
    const cparroquia = (this.estaVacio(this.registro.cparroquia)) ? '' : this.registro.cparroquia;
    this.registro.codigopostal = cprovincia + ccanton + cparroquia;
  }

}
