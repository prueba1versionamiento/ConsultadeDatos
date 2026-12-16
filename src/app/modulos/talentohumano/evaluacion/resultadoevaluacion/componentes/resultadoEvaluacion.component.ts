import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { LovPeriodoEvaluacionComponent } from '@cima/modulos/talentohumano/lov/periodoevaluacion/componentes/lov.periodoEvaluacion.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-resultado-evaluacion',
  templateUrl: 'resultadoEvaluacion.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent, LovPeriodoEvaluacionComponent],
})
export class ResultadoEvaluacionComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('lovpersona', { static: false })
  private lovPersonas: LovPersonasComponent;

  @ViewChild('lovperiodoeval', { static: false })
  private lovPeriodoEvaluacion: LovPeriodoEvaluacionComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TthuResultadoEvaluacion', 'RESULTADOEVALUACION', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    if (!super.validaFiltrosRequeridos()) {
      return;
    }
    super.crearNuevo();
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.registro.pk.cperiodoevaluacion = this.mfiltros.pk_cperiodoevaluacion;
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cpersona', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.ccompania = t.pk.ccompania and i.pk.cpersona = t.pk.cpersona');

    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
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

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }

  mostrarLovPeriodoEvaluacion(): void {
    if (!this.lovPeriodoEvaluacion.consulto) {
      this.lovPeriodoEvaluacion.consultar();
    }
    this.lovPeriodoEvaluacion.showDialog();
  }

  fijarLovPeriodoEvaluacionSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltros.pk_cperiodoevaluacion = reg.registro.pk.cperiodoevaluacion;
      this.mcampos.nperiodoevaluacion = reg.registro.nombre;
      this.registro.pk.cperiodoevaluacion = reg.registro.pk.cperiodoevaluacion;
      this.consultar();
    }
  }

  mostrarLovPersona(): void {
    this.lovPersonas.showDialog();
  }

  fijarLovPersonaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.pk.cpersona = reg.registro.cpersona;
      this.registro.mdatos.npersona = reg.registro.nombre;
    }
  }
}
