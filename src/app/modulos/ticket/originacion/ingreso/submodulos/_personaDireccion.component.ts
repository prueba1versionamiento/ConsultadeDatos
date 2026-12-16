import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem, MessageService } from 'primeng/api';
import { LovPaisesComponent } from '@cima/modulos/generales/lov/paises/componentes/lov.paises.component';
import { LovProvinciasComponent } from '@cima/modulos/generales/lov/provincias/componentes/lov.provincias.component';
import { LovCantonesComponent } from '@cima/modulos/generales/lov/cantones/componentes/lov.cantones.component';
import { LovCiudadesComponent } from '@cima/modulos/generales/lov/ciudades/componentes/lov.ciudades.component';
import { LovParroquiasComponent } from '@cima/modulos/generales/lov/parroquias/componentes/lov.parroquias.component';
import { Message } from '@cima/libreria/Message';
import { v4 as uuidv4 } from 'uuid';
import { SharedModule } from '../../../../../util/shared/shared.module';
@Component({
  selector: 'app-persona-direccion',
  template: `
    <app-lov-paises (eventoCliente)="fijarLovPaisesSelec($event)"></app-lov-paises>
    <app-lov-provincias (eventoCliente)="fijarLovProvinciasSelec($event)"></app-lov-provincias>
    <app-lov-cantones (eventoCliente)="fijarLovCantonesSelec($event)"></app-lov-cantones>
    <app-lov-parroquias (eventoCliente)="fijarLovParroquiasSelec($event)"></app-lov-parroquias>
    <app-lov-ciudades (eventoCliente)="fijarLovCiudadesSelec($event)"></app-lov-ciudades>
  `,
  providers: [MessageService],
  standalone: true,
  imports: [SharedModule, LovPaisesComponent, LovProvinciasComponent, LovCantonesComponent, LovParroquiasComponent, LovCiudadesComponent]
})
export class PersonaDireccionComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild(LovPaisesComponent, { static: false })
  public lovPaises: LovPaisesComponent;

  @ViewChild(LovProvinciasComponent, { static: false })
  public lovProvincias: LovProvinciasComponent;

  @ViewChild(LovCantonesComponent, { static: false })
  public lovCantones: LovCantonesComponent;

  @ViewChild(LovParroquiasComponent, { static: false })
  public lovParroquias: LovParroquiasComponent;

  @ViewChild(LovCiudadesComponent, { static: false })
  public lovCiudades: LovCiudadesComponent;

  public ltipodireccion: SelectItem[] = [{ label: '...', value: null }];

  public msgserror: Message[];

  public espaisexterior = false;

  public esregistrotributario = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TperPersonaDireccion', 'DIRECCION', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
  }

  actualizar() {
  }

  eliminar() {
  }

  cancelar() {
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'N', 't.direccion', this.mfiltros, this.mfiltrosesp);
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
    this.mfiltros.tipodireccionccatalogo = 9;
    this.mfiltros.tipodireccioncdetalle = 1;
    this.mfiltros.principal = 1;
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
    this.espaisexterior = false;
    this.lovPaises.mfiltros.pk = 'EC';
    this.lovPaises.consultar();
    this.lovPaises.showDialog();
  }

  /**Retorno de lov de paises. */
  fijarLovPaisesSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cpais = reg.registro.pk;
      this.registro.mdatos.npais = reg.registro.nombre;
      if (reg.registro.pk === 'EC') {
        this.espaisexterior = false;
        this.registro.cpprovincia = null;
        this.registro.mdatos.nprovincia = null;
        this.registro.ccanton = null;
        this.registro.mdatos.ncanton = null;
        this.registro.cparroquia = null;
        this.registro.mdatos.nparroquia = null;
        this.registro.cciudad = null;
        this.registro.mdatos.nciudad = null;
        this.mostrarLovProvincias();
        this.actualizarDireccionTributaria();
      } else {
        this.espaisexterior = true;
        this.registro.cpprovincia = "00";
        this.registro.mdatos.nprovincia = ""
        this.registro.ccanton = "00";
        this.registro.mdatos.ncanton = "";
        this.registro.cparroquia = null;
        this.registro.mdatos.nparroquia = null;
        this.registro.cciudad = null;
        this.registro.mdatos.nciudad = null;
        this.mostrarLovCiudades();
        this.actualizarDireccionTributaria();
      }
    }
  }

  /**Muestra lov de provincias */
  mostrarLovProvincias(): void {
    this.msgserror = [];
    if (this.estaVacio(this.registro.cpais)) {
      this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'PAÍS REQUERIDO' }];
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
    this.msgserror = [];
    if (this.estaVacio(this.registro.cpais)) {
      this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'PAÍS REQUERIDO' }];
      return;
    }
    if (this.estaVacio(this.registro.cpprovincia)) {
      this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'PROVINCIA REQUERIDO' }];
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
    this.msgserror = [];
    if (this.estaVacio(this.registro.cpais)) {
      this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'PAÍS REQUERIDO' }];
      return;
    }
    if (this.estaVacio(this.registro.cpprovincia)) {
      this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'PROVINCIA REQUERIDO' }];
      return;
    }
    if (this.estaVacio(this.registro.ccanton)) {
      this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'CANTÓN REQUERIDO' }];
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
    this.msgserror = [];
    if (this.estaVacio(this.registro.cpais)) {
      this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'PAÍS REQUERIDO' }];
      return;
    }
    if (this.estaVacio(this.registro.cpprovincia)) {
      this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'PROVINCIA REQUERIDO' }];
      return;
    }
    if (this.estaVacio(this.registro.ccanton)) {
      this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'CANTÓN REQUERIDO' }];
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

  public actualizarDireccionTributaria() {
    if (this.registro.cpais != 'EC' || this.registro.tipodireccioncdetalle === '3') {
      this.esregistrotributario = true;
      this.registro.esdirecciontributaria = true;
      this.registro.codigopostal = '';
      this.registro.identificaciontributaria = '';
    } else {
      this.registro.esdirecciontributaria = '';
      this.registro.identificaciontributaria = '';
      this.registro.codigopostal = '';
    }
  }

  public generarcodigo() {
    const cprovincia = (this.estaVacio(this.registro.cpprovincia)) ? '' : this.registro.cpprovincia;
    const ccanton = (this.estaVacio(this.registro.ccanton)) ? '' : this.registro.ccanton;
    const cparroquia = (this.estaVacio(this.registro.cparroquia)) ? '' : this.registro.cparroquia;
    this.registro.codigopostal = cprovincia + ccanton + cparroquia;
  }

}
