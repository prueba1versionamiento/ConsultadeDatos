import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { PersonaRefLaboralComponent } from './_personaRefLaboral.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-persona-exp-laboral',
  templateUrl: '_personaExpLaboral.html',
  standalone: true,
  imports: [SharedModule, PersonaRefLaboralComponent],
})
export class PersonaExpLaboralComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild(PersonaRefLaboralComponent, { static: true })
  refLaboral: PersonaRefLaboralComponent;

  public lprofesion: SelectItem[] = [{ label: '...', value: null }];

  public lmotivosalida: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TthuExperienciaLaboral', 'EXPERIENCIALABORAL', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
  }

  ngAfterViewInit() {
    this.mcampos.camposfecha.finicio = null;
    this.mcampos.camposfecha.ffin = null;
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.registro.cmotsalidaccatalogo = 9394;
  }

  actualizar() {
    this.registro.finicio = this.fechaToInteger(this.registro.mdatos.finicio);
    this.registro.ffin = this.fechaToInteger(this.registro.mdatos.ffin);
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
    //    this.crearDtoConsulta();
    //    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.finicio', this.mfiltros, this.mfiltrosesp);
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
  }

  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  mostrarListaReferenciaLaboral(regExpLaboral) {
    this.selectRegistro(regExpLaboral);
    this.mostrarDialogoGenerico = false;
    this.refLaboral.mostrarDialogoLista = true;
  }
}
