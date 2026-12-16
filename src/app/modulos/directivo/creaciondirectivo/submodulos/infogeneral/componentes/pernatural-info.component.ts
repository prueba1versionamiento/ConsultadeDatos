import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';

import { LovNacionalidadesComponent } from '@cima/modulos/generales/lov/nacionalidades/componentes/lov.nacionalidades.component';

@Component({
  selector: 'app-directivo-pernatural',
  template: `<app-lov-nacionalidades (eventoCliente)=fijarLovNacionalidadesSelec($event)></app-lov-nacionalidades>`,
  standalone: true,
  imports: [LovNacionalidadesComponent]
})
export class PerNaturalInfoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild(LovNacionalidadesComponent, { static: false })
  private lovNacionalidades: LovNacionalidadesComponent;

  public lprofesion: SelectItem[] = [{ label: '...', value: null }];

  public letnia: SelectItem[] = [{ label: '...', value: null }];

  public ltipodiscapacidad: SelectItem[] = [{ label: '...', value: null }];

  public lgradodiscapacidad: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TperNatural', 'NATURAL', true);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
    // this.llenarGenero();
    // this.llenarEstadoCivil();
    // this.llenarNivelEstudios();
  }

  ngAfterViewInit() {
    this.mcampos.camposfecha.discapfemisioncarnet = null;
    this.mcampos.camposfecha.discapfcaducidadcarnet = null;
  }

  crearNuevo() {
    super.crearNuevo();

    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.registro.optlock = 0;
    this.registro.estadocivilccatalogo = 211;
    this.registro.nivelestudiosccatalogo = 212;
    this.registro.profesionccatalogo = 216;
    this.registro.discapctipoccatalogo = 1032;
    this.registro.discapcgradoccatalogo = 9389;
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

  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'N', 't.pk.cpersona', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenNacionalidad', 'nombre', 'nnacionalidad', 'i.pk = t.cnacionalidad');
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersonarepresentante', 'i.pk.cpersona = t.cpersonarepresentante');

    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
    this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    // this.calcularEdad();
  }

  grabar(): void {
    this.actualizar();
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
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

  mostrarLovNacionalidades(): void {
    // this.lovNacionalidades.mfiltrosigual.pk = 'ECU';
    this.lovNacionalidades.consultar();
    this.lovNacionalidades.showDialog();
  }

  fijarLovNacionalidadesSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cnacionalidad = reg.registro.pk;
      this.registro.mdatos.nnacionalidad = reg.registro.nombre;
    }
  }

  calcularEdad() {
    if (this.registro.fnacimiento) {
      let fnacimiento = this.registro.fnacimiento;
      if (typeof fnacimiento === 'string') {
        fnacimiento = new Date(fnacimiento)
      }
      let timeDiff = Math.abs(Date.now() - fnacimiento);
      let edad = (timeDiff / (1000 * 3600 * 24)) / 365;
      edad = Number(edad.toFixed(2));
      this.mcampos.edad = edad;
    }
  }
}
