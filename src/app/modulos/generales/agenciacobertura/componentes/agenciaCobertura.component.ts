import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovPaisesComponent } from '../../lov/paises/componentes/lov.paises.component';
import { LovProvinciasComponent } from '../../lov/provincias/componentes/lov.provincias.component';
import { LovCantonesComponent } from '../../lov/cantones/componentes/lov.cantones.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-agencia-cobertura',
  templateUrl: 'agenciaCobertura.html',
  standalone: true,
  imports: [SharedModule, LovPaisesComponent, LovProvinciasComponent, LovCantonesComponent],
})
export class AgenciaCoberturaComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovPaisesComponent, { static: false })
  private lovPaises: LovPaisesComponent;

  @ViewChild(LovProvinciasComponent, { static: false })
  private lovProvincias: LovProvinciasComponent;

  @ViewChild(LovCantonesComponent, { static: false })
  private lovCantones: LovCantonesComponent;

  lsucursales: SelectItem[] = [{ label: "...", value: null }];
  lagenciastotal: any = [];
  lagencias: SelectItem[] = [{ label: "...", value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TgenAgenciaCobertura', 'TGENAGENCIACOBERTURA', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
    this.consultarCatalogos();
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.optlock = 0;
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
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
    //Aqui que toma el registro se llama al metodo para cargar las agencias
    this.fijarListaAgencias(registro.pk.csucursal);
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.csucursal', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenSucursal', 'nombre', 'ncsucursal', 'i.pk.csucursal=t.pk.csucursal and i.pk.ccompania=t.pk.ccompania');
    consulta.addSubquery('TgenAgencia', 'nombre', 'ncagencia', 'i.pk.cagencia=t.pk.cagencia and i.pk.csucursal=t.pk.csucursal and i.pk.ccompania=t.pk.ccompania');
    consulta.addSubquery('TgenPais', 'nombre', 'npais', 'i.pk = t.pk.cpais ');
    consulta.addSubquery('TgenProvincia', 'nombre', 'nprovincia', 'i.pk.cpais = t.pk.cpais and i.pk.cpprovincia = t.pk.cpprovincia ');
    consulta.addSubquery('TgenCanton', 'nombre', 'ncanton', 'i.pk.cpais = t.pk.cpais and i.pk.cpprovincia=t.pk.cpprovincia and i.pk.ccanton=t.pk.ccanton');
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
    this.mfiltros.pk_csucursal = this.mcampos.csucursal;
    this.mfiltros.pk_cagencia = this.mcampos.cagencia;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consultaSucursal = super.crearConsulta("TgenSucursal", "Y", "t.nombre", {}, {});
    consultaSucursal.cantidad = 100;
    this.addConsultaCatalogos("SUCURSAL", consultaSucursal, this.lsucursales, super.llenaListaCatalogo, "pk.csucursal");

    const consultaAgencia = super.crearConsulta("TgenAgencia", "Y", "t.nombre", {}, {});
    consultaAgencia.cantidad = 500;
    this.addConsultaCatalogos("AGENCIA", consultaAgencia, this.lagenciastotal, super.llenaListaCatalogo,);

    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos(resp) {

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

  cambiarSucursal(event: any) {
    if (this.estaVacio(event?.value)) {
      this.mcampos.cagencia = null;
      return;
    }

    this.fijarListaAgencias(Number(event.value));
  }

  fijarListaAgencias(csucursal: any) {
    this.lagencias = [];
    this.lagencias.push({ label: '...', value: null });
    for (const i in this.lagenciastotal) {
      if (this.lagenciastotal.hasOwnProperty(i)) {
        const reg: any = this.lagenciastotal[i];
        if (reg !== undefined && reg.value !== '' && reg.value !== null && reg.value.csucursal === Number(csucursal)) {
          this.lagencias.push({ label: reg.label, value: reg.value.cagencia });
        }
      }
    }
  }

  cambiaryllenarsucursaltabla(event: any) {
    if (this.estaVacio(event?.value)) {
      this.mcampos.cagencia = null;
      return;
    }

    this.registro.mdatos.ncsucursal = event?.originalEvent?.target?.innerText;

    this.fijarListaAgencias(Number(event.value));
  }

  llenaragenciatabla(event: any) {
    this.registro.mdatos.ncagencia = event?.originalEvent?.target?.innerText;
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
      this.registro.mdatos.npais = reg.registro.nombre;
      this.registro.pk.cpais = reg.registro.pk;

      this.registro.pk.cpprovincia = null;
      this.registro.mdatos.nprovincia = null;
      this.registro.pk.ccanton = null;
      this.registro.mdatos.ncanton = null;
      this.mostrarLovProvincias();
    }
  }

  /**Muestra lov de provincia */
  mostrarLovProvincias(): void {
    if (this.estaVacio(this.registro.pk.cpais)) {
      this.mostrarMensajeError('PAÍS REQUERIDO');
      return;
    }
    this.lovProvincias.mfiltros.pk_cpais = this.registro.pk.cpais;
    this.lovProvincias.consultar();
    this.lovProvincias.showDialog();
  }

  /**Retorno de lov de provincia. */
  fijarLovProvinciasSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.pk.cpprovincia = reg.registro.pk.cpprovincia;
      this.registro.mdatos.nprovincia = reg.registro.nombre;

      this.registro.pk.ccanton = null;
      this.registro.mdatos.ncanton = null;
      this.mostrarLovCantones();
    }
  }

  /**Muestra lov de cantones */
  mostrarLovCantones(): void {
    if (this.estaVacio(this.registro.pk.cpais)) {
      this.mostrarMensajeError('PAÍS REQUERIDO');
      return;
    }
    if (this.estaVacio(this.registro.pk.cpprovincia)) {
      this.mostrarMensajeError('PROVINCIA REQUERIDO');
      return;
    }
    this.lovCantones.mfiltros.pk_cpais = this.registro.pk.cpais;
    this.lovCantones.mfiltros.pk_cpprovincia = this.registro.pk.cpprovincia;
    this.lovCantones.consultar();
    this.lovCantones.showDialog();
  }

  /**Retorno de lov de cantones. */
  fijarLovCantonesSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.pk.ccanton = reg.registro.pk.ccanton;
      this.registro.mdatos.ncanton = reg.registro.nombre;
    }
  }

}
