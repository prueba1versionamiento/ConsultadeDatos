import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';

@Component({
  selector: 'app-persona-natural',
  template: ``,
  standalone: false
})
export class PersonaNaturalComponent extends BaseComponent implements OnInit, AfterViewInit {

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
    this.registro.creenciareligiosaccatalogo = 70;
    this.registro.compartecreenciaccatalogo = 71;
    this.registro.optlock = 0;
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
  }

  actualizar() {
    super.actualizar();
    this.registro.creenciareligiosaccatalogo = 70;
    this.registro.compartecreenciaccatalogo = 71;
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
    consulta.addSubquery('TgenNacionalidad', 'nombre', 'nnacionalidadadicional', 'i.pk = t.cnacionalidadadicional');
    this.addConsulta(consulta);
    const consultaPais = super.crearConsulta(this.entityBean, 'N', 't.pk.cpersona', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenPais', 'nombre', 'npaisnacimiento', 'i.pk = t.cpaisnacimiento');
    consulta.addSubquery('TgenPais', 'pk', 'cpaisnacionalidad', 'i.cnacionalidad = t.cnacionalidad');
    consulta.addSubquery('TgenPais', 'pk', 'cpaisotranacionalidad', 'i.cnacionalidad = t.cnacionalidadadicional');
    this.addConsulta(consultaPais);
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
    if (resp.TERCERAPERSONA != undefined && resp.TERCERAPERSONA) {
      this.registro.apellidopaterno = resp.TERCERAPERSONA.mdatos.apellidopaterno;
      this.registro.apellidomaterno = resp.TERCERAPERSONA.mdatos.apellidomaterno;
      this.registro.primernombre = resp.TERCERAPERSONA.mdatos.primernombre;
      this.registro.segundonombre = resp.TERCERAPERSONA.mdatos.segundonombre;
    }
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
}
