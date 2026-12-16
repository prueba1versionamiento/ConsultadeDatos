import { LovNacionalidadesComponent } from '@cima/modulos/generales/lov/nacionalidades/componentes/lov.nacionalidades.component';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovPaisesComponent } from '@cima/modulos/generales/lov/paises/componentes/lov.paises.component';


@Component({
  selector: 'app-persona-natural',
  template: `
    <app-lov-nacionalidades (eventoCliente)=fijarLovNacionalidadesSelec($event)></app-lov-nacionalidades>
    <app-lov-paises (eventoCliente)="fijarLovPaisNaciSelec($event)"></app-lov-paises>
    `,
  standalone: true,
  imports: [LovNacionalidadesComponent, LovPaisesComponent]
})
export class PersonaNaturalComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild(LovPaisesComponent, { static: false })
  private lovPaises: LovPaisesComponent;

  @ViewChild(LovNacionalidadesComponent, { static: false })
  private lovNacionalidades: LovNacionalidadesComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TperNatural', 'NATURAL', true);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.estadocivilccatalogo = 211;
    this.registro.nivelestudiosccatalogo = 212;
    this.registro.profesionccatalogo = 216;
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
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'N', 't.pk.cpersona', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenNacionalidad', 'nombre', 'nnacionalidad', 'i.pk = t.cnacionalidad');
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
    this.actualizar();
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  validaGrabar() {
    return super.validaGrabar('NO HA REALIZADO LA VALIDACIÓN DEL FORMULARIO[INFORMACION GENERAL]');
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  /**Muestra lov de nacionalidades */
  mostrarLovNacionalidades(): void {
    this.lovNacionalidades.mfiltros.pk = 'ECU';
    this.lovNacionalidades.consultar();
    this.lovNacionalidades.showDialog();
  }

  /**Retorno de lov de nacionalidades. */
  fijarLovNacionalidadesSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cnacionalidad = reg.registro.pk;
      this.registro.mdatos.nnacionalidad = reg.registro.nombre;
    }
  }

  /**Muestra lov de paises */
  mostrarLovPaisNaci(): void {
    this.lovPaises.mfiltros.pk = '';
    this.lovPaises.consultar();
    this.lovPaises.showDialog();
  }

  /**Retorno de lov de paises. */
  fijarLovPaisNaciSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cpaisnacimiento = reg.registro.pk;
      this.registro.mdatos.npaisnacimiento = reg.registro.nombre;
    }
  }

  limpiarFNacimiento(comp) {
    setTimeout(function () {
      comp.registro.fnacimiento = null;
    }, 500);
  }

  validarEmail() {
    console.log(this.registro);
  }

  enceraPep() {
    if (!this.registro.espep) {
      this.registro.cargopep = null;
    }
  }
}