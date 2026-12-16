import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovBpmProcesosComponent } from '../../../lov/bpmprocesos/componentes/lov.bpmProcesos.component';
import { BpmDetalleFlujoComponent } from './_bpmDetalleFlujo.component';
import { BpmTareasComponent } from './_bpmTareas.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-bpm-param-flujos',
  templateUrl: 'bpmParamFlujos.html',
  standalone: true,
  imports: [SharedModule, LovBpmProcesosComponent, BpmDetalleFlujoComponent, BpmTareasComponent]
})
export class BpmParamFlujosComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(BpmDetalleFlujoComponent, { static: false })
  bpmDetalleFlujo: BpmDetalleFlujoComponent;

  @ViewChild(BpmTareasComponent, { static: false })
  bpmTareas: BpmTareasComponent;

  @ViewChild(LovBpmProcesosComponent, { static: false })
  lovProcesos: LovBpmProcesosComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'BPMFLUJOSREGLAS', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
  }

  selectRegistro(registro: any) {
    // No existe para el padre
  }

  crearNuevo() {
    // No existe para el padre
  }

  actualizar() {
    // No existe para el padre
  }

  eliminar() {
    // No existe para el padre
  }

  cancelar() {
    // No existe para el padre
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta() {
    this.fijarFiltrosConsulta();
    // Consulta datos.
    const conDetalle = this.bpmDetalleFlujo.crearDtoConsulta();
    this.addConsultaPorAlias(this.bpmDetalleFlujo.alias, conDetalle);

    const conTareas = this.bpmTareas.crearDtoConsulta();
    this.addConsultaPorAlias(this.bpmTareas.alias, conTareas);
  }

  private fijarFiltrosConsulta() {
    this.bpmDetalleFlujo.fijarFiltrosConsulta();
    this.bpmTareas.fijarFiltrosConsulta();
  }

  validaFiltrosConsulta(): boolean {
    return this.bpmDetalleFlujo.validaFiltrosRequeridos() && this.bpmTareas.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    this.bpmDetalleFlujo.postQuery(resp);
    this.bpmTareas.postQuery(resp);
  }

  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    // super.addMantenimientoPorAlias(this.bpmDetalleFlujo.alias, this.bpmDetalleFlujo.getMantenimiento(1));
    super.addMantenimientoPorAlias(this.bpmTareas.alias, this.bpmTareas.getMantenimiento(2));

    // para adicionar otros entity bean super.addMantenimientoPorAlias('alias',mantenimiento);  pude ser de otros componentes
    super.grabar();
  }

  public crearDtoMantenimiento() {
    // No existe para el padre
  }

  public postCommit(resp: any) {
    // this.bpmDetalleFlujo.postCommitEntityBean(resp, this.getDtoMantenimiento(this.bpmDetalleFlujo.alias));
    this.bpmTareas.postCommitEntityBean(resp, this.getDtoMantenimiento(this.bpmTareas.alias));
  }


  /**Muestra lov de personas */
  mostrarLovProcesos(): void {
    this.lovProcesos.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovProcesosSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.cproceso = reg.registro.pk.cproceso;
      this.mcampos.nproceso = reg.registro.nombre;

      this.bpmDetalleFlujo.mcampos.cmodulo = reg.registro.mdatos.cmodulo;
      this.bpmTareas.mcampos.cmodulo = reg.registro.mdatos.cmodulo;

      this.bpmDetalleFlujo.mfiltros.pk_cbaseconocimiento = reg.registro.pk.cbaseconocimiento;
      this.bpmTareas.mfiltros.pk_cbaseconocimiento = reg.registro.pk.cbaseconocimiento;

      this.bpmDetalleFlujo.mfiltros.pk_cproceso = reg.registro.pk.cproceso;
      this.bpmTareas.mfiltros.pk_cproceso = reg.registro.pk.cproceso;

      this.consultar();
    }
  }

}
