import { Component, Input, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { NgForm } from '@angular/forms';
import { LovPaisesComponent } from '@cima/modulos/generales/lov/paises/componentes/lov.paises.component';
import { LovProvinciasComponent } from '@cima/modulos/generales/lov/provincias/componentes/lov.provincias.component';
import { LovCantonesComponent } from '@cima/modulos/generales/lov/cantones/componentes/lov.cantones.component';
import { LovParroquiasComponent } from '@cima/modulos/generales/lov/parroquias/componentes/lov.parroquias.component';
import { LovCiudadesComponent } from '@cima/modulos/generales/lov/ciudades/componentes/lov.ciudades.component';
import { Message } from '@cima/libreria/Message';
import { v4 as uuidv4 } from 'uuid';
import { SharedModule } from '../../../../../util/shared/shared.module';

@Component({
  selector: 'app-tic-ingreso-juridico',
  template: ` <app-lov-paises (eventoCliente)="fijarLovPaisesSelec($event)"></app-lov-paises>
  <app-lov-provincias (eventoCliente)="fijarLovProvinciasSelec($event)"></app-lov-provincias>
  <app-lov-cantones (eventoCliente)="fijarLovCantonesSelec($event)"></app-lov-cantones>
  <app-lov-parroquias (eventoCliente)="fijarLovParroquiasSelec($event)"></app-lov-parroquias>
  <app-lov-ciudades (eventoCliente)="fijarLovCiudadesSelec($event)"></app-lov-ciudades>
  `,
  standalone: true,
  imports: [SharedModule, LovPaisesComponent, LovProvinciasComponent, LovCantonesComponent, LovParroquiasComponent, LovCiudadesComponent]
})
export class TicIngresoJuridicoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('ngForm', { static: true }) ngForm: NgForm;

  @Input() esClienteSocio: boolean = false;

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

  public msgserror: Message[];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TticJuridica', 'TTICJURIDICATICKET', true);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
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

  // Inicia CONSULTA *********************

  consultar() {
    // La consulta se hace desde el componente padre.
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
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
      if (reg.registro.pk === 'EC') {
        this.registro.cpprovincia = null;
        this.registro.mdatos.nprovincia = null;
        this.registro.ccanton = null;
        this.registro.mdatos.ncanton = null;
        this.registro.cparroquia = null;
        this.registro.mdatos.nparroquia = null;
        this.registro.cciudad = null;
        this.registro.mdatos.nciudad = null;
        this.mostrarLovProvincias();
      } else {
        this.registro.cpprovincia = "00";
        this.registro.mdatos.nprovincia = ""
        this.registro.ccanton = "00";
        this.registro.mdatos.ncanton = "";
        this.registro.cparroquia = null;
        this.registro.mdatos.nparroquia = null;
        this.registro.cciudad = null;
        this.registro.mdatos.nciudad = null;
        this.mostrarLovCiudades();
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

}
