import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { LovCantonesComponent } from '../../../generales/lov/cantones/componentes/lov.cantones.component';
import { LovPaisesComponent } from '../../../generales/lov/paises/componentes/lov.paises.component';
import { LovProvinciasComponent } from '../../../generales/lov/provincias/componentes/lov.provincias.component';


@Component({
  selector: 'app-parroquias',
  templateUrl: 'parroquias.html',
  standalone: true,
  imports: [SharedModule, LovPaisesComponent, LovProvinciasComponent, LovCantonesComponent],
})
export class ParroquiasComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovPaisesComponent, { static: false })
  private lovPaises: LovPaisesComponent;

  @ViewChild(LovProvinciasComponent, { static: false })
  private lovProvincias: LovProvinciasComponent;

  @ViewChild(LovCantonesComponent, { static: false })
  private lovCantones: LovCantonesComponent;


  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TgenParroquia', 'PARROQUIA', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    if (!this.validaFiltrosConsulta()) {
      return;
    }
    super.crearNuevo();
    this.registro.optlock = 0;
    this.registro.pk.cpais = this.mfiltros.pk_cpais;
    this.registro.pk.cpprovincia = this.mfiltros.pk_cpprovincia;
    this.registro.pk.ccanton = this.mfiltros.pk_ccanton;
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.nombre', this.mfiltros, this.mfiltrosesp);
    consulta.cantidad = 50;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    if (this.estaVacio(this.mfiltros.pk_cpais)) {
      this.mostrarMensajeError('PAÍS REQUERIDO');
      return;
    }
    if (this.estaVacio(this.mfiltros.pk_cpprovincia)) {
      this.mostrarMensajeError('PROVINCIA REQUERIDA');
      return;
    }
    if (this.estaVacio(this.mfiltros.pk_ccanton)) {
      this.mostrarMensajeError('CANTÓN REQUERIDO');
      return;
    }
    return super.validaFiltrosRequeridos();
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

  /**Muestra lov de paises */
  mostrarLovPaises(): void {
    this.lovPaises.mfiltros.pk = 'EC';
    this.lovPaises.consultar();
    this.lovPaises.showDialog();
  }

  /**Retorno de lov de paises. */
  fijarLovPaisesSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltros.pk_cpais = reg.registro.pk;
      this.mcampos.npais = reg.registro.nombre;

      this.mfiltros.pk_cpprovincia = null;
      this.mcampos.nprovincia = null;
      this.mfiltros.pk_ccanton = null;
      this.mcampos.ncanton = null;
    }
    this.mostrarLovProvincias();
  }

  /**Muestra lov de provincias */
  mostrarLovProvincias(): void {
    if (this.estaVacio(this.mfiltros.pk_cpais)) {
      this.mostrarMensajeError('PAÍS REQUERIDO');
      return;
    }
    this.lovProvincias.mfiltros.pk_cpais = this.mfiltros.pk_cpais;
    this.lovProvincias.consultar();
    this.lovProvincias.showDialog();
  }

  /**Retorno de lov de provincias. */
  fijarLovProvinciasSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltros.pk_cpprovincia = reg.registro.pk.cpprovincia;
      this.mcampos.nprovincia = reg.registro.nombre;

      this.mfiltros.pk_ccanton = null;
      this.mcampos.ncanton = null;
    }
    this.mostrarLovCantones();
  }

  /**Muestra lov de cantones */
  mostrarLovCantones(): void {
    if (this.estaVacio(this.mfiltros.pk_cpais)) {
      this.mostrarMensajeError('PAÍS REQUERIDO');
      return;
    }
    if (this.estaVacio(this.mfiltros.pk_cpprovincia)) {
      this.mostrarMensajeError('PROVINCIA REQUERIDO');
      return;
    }
    this.lovCantones.mfiltros.pk_cpais = this.mfiltros.pk_cpais;
    this.lovCantones.mfiltros.pk_cpprovincia = this.mfiltros.pk_cpprovincia;
    this.lovCantones.consultar();
    this.lovCantones.showDialog();
  }

  /**Retorno de lov de cantones. */
  fijarLovCantonesSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltros.pk_ccanton = reg.registro.pk.ccanton;
      this.mcampos.ncanton = reg.registro.nombre;

      this.consultar();
    }
  }

}
