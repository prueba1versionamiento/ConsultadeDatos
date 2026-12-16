import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';

import { LovNacionalidadesComponent } from '@cima/modulos/generales/lov/nacionalidades/componentes/lov.nacionalidades.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-persona-natural',
  template: `<app-lov-nacionalidades (eventoCliente)=fijarLovNacionalidadesSelec($event)></app-lov-nacionalidades>
            <app-lov-personas #lovpersonarepresentante (eventoCliente)="fijarLovPersonaRepresentante($event)"></app-lov-personas>`,
  standalone: true,
  imports: [SharedModule, LovNacionalidadesComponent, LovPersonasComponent]
})
export class PersonaNaturalComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('lovpersonarepresentante', { static: false })
  private lovRepresentante: LovPersonasComponent;

  @ViewChild(LovNacionalidadesComponent, { static: false })
  private lovNacionalidades: LovNacionalidadesComponent;

  public lestadocivil: SelectItem[] = [{ label: '...', value: null }];

  public lgenero: SelectItem[] = [{ label: '...', value: null }];

  public lnivelestudios: SelectItem[] = [{ label: '...', value: null }];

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
    this.llenarGenero();
    this.llenarEstadoCivil();
    this.llenarNivelEstudios();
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
    this.registro.discapfemisioncarnet = this.fechaToInteger(this.registro.mdatos.discapfemisioncarnet);
    this.registro.discapfcaducidadcarnet = this.fechaToInteger(this.registro.mdatos.discapfcaducidadcarnet);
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
    this.calcularEdad();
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
    this.lovNacionalidades.mfiltrosigual.pk = 'ECU';
    this.lovNacionalidades.consultar();
    this.lovNacionalidades.showDialog();
  }

  fijarLovNacionalidadesSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cnacionalidad = reg.registro.pk;
      this.registro.mdatos.nnacionalidad = reg.registro.nombre;
    }
  }

  mostrarLovPersonaRepresentante(): void {
    this.lovRepresentante.showDialog();
  }

  fijarLovPersonaRepresentante(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cpersonarepresentante = reg.registro.cpersona;
      this.registro.mdatos.npersonarepresentante = reg.registro.nombre;
    }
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
