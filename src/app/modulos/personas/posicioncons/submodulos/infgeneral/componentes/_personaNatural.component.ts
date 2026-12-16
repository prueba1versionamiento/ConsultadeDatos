import { Component, OnInit, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';


@Component({
  selector: 'app-persona-natural',
  template: '',
  standalone: true
})
export class PersonaNaturalComponent extends BaseComponent implements OnInit, AfterViewInit {

  public lestadocivil: SelectItem[] = [{ label: '...', value: null }];

  public lgenero: SelectItem[] = [{ label: '...', value: null }];

  public lnivelestudios: SelectItem[] = [{ label: '...', value: null }];

  public lprofesion: SelectItem[] = [{ label: '...', value: null }];

  public letnia: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TperNatural', 'NATURAL', true);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
    this.llenarGenero();
    this.llenarEstadoCivil();
    this.llenarNivelEstudios();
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
    return super.validaGrabar('NO HA REALIZADADO LA VALIDACIÓN DEL FORMULARIO[INFORMACION GENERAL]');
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  llenarGenero() {
    this.lgenero = [];
    this.lgenero.push({ label: '...', value: null });
    this.lgenero.push({ label: 'MASCULINO', value: 'M' });
    this.lgenero.push({ label: 'FEMENINO', value: 'F' });
  }

  llenarEstadoCivil() {
    this.lestadocivil = [];
    this.lestadocivil.push({ label: '...', value: null });
    this.lestadocivil.push({ label: 'CASADO/A', value: 'C' });
    this.lestadocivil.push({ label: 'DIVORCIADO/A', value: 'D' });
    this.lestadocivil.push({ label: 'SOLTERO/A', value: 'S' });
    this.lestadocivil.push({ label: 'UNIONLIBRE', value: 'U' });
    this.lestadocivil.push({ label: 'VIUDO/A', value: 'V' });
  }

  llenarNivelEstudios() {
    this.lnivelestudios = [];
    this.lnivelestudios.push({ label: '...', value: null });
    this.lnivelestudios.push({ label: 'FORMACION TECNICA', value: 'T' });
    this.lnivelestudios.push({ label: 'POSGRADO', value: 'G' });
    this.lnivelestudios.push({ label: 'PRIMARIA', value: 'P' });
    this.lnivelestudios.push({ label: 'SECUNDARIA', value: 'S' });
    this.lnivelestudios.push({ label: 'SIN ESTUDIOS', value: 'N' });
    this.lnivelestudios.push({ label: 'UNIVERSITARIA', value: 'U' });
  }

}
