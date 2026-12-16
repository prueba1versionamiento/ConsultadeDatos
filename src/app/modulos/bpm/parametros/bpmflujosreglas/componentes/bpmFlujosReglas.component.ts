import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovBpmBaseConocimientoComponent } from '../../../lov/bpmbaseconocimiento/componentes/lov.bpmBaseConocimiento.component';
import { BpmFlujosComponent } from './_bpmFlujos.component';
import { BpmReglasComponent } from './_bpmReglas.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-bpm-flujosreglas',
  templateUrl: 'bpmFlujosReglas.html',
  standalone: true,
  imports: [SharedModule, LovBpmBaseConocimientoComponent, BpmFlujosComponent, BpmReglasComponent]
})
export class BpmFlujosReglasComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(BpmFlujosComponent, { static: false })
  bpmFlujos: BpmFlujosComponent;

  @ViewChild(BpmReglasComponent, { static: false })
  bpmReglas: BpmReglasComponent;

  @ViewChild(LovBpmBaseConocimientoComponent, { static: false })
  lovBaseConocimiento: LovBpmBaseConocimientoComponent;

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
    const conFlujos = this.bpmFlujos.crearDtoConsulta();
    this.addConsultaPorAlias(this.bpmFlujos.alias, conFlujos);

    const conReglas = this.bpmReglas.crearDtoConsulta();
    this.addConsultaPorAlias(this.bpmReglas.alias, conReglas);

    const conCampos = this.bpmFlujos.bpmFlujosCampos.crearDtoConsulta();
    this.addConsultaPorAlias(this.bpmFlujos.bpmFlujosCampos.alias, conCampos);
  }

  private fijarFiltrosConsulta() {
    this.bpmFlujos.fijarFiltrosConsulta();
    this.bpmReglas.fijarFiltrosConsulta();
    this.bpmFlujos.bpmFlujosCampos.fijarFiltrosConsulta();
  }

  validaFiltrosConsulta(): boolean {
    return this.bpmFlujos.validaFiltrosRequeridos() && this.bpmReglas.validaFiltrosRequeridos() &&
      this.bpmFlujos.bpmFlujosCampos.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    this.bpmFlujos.postQuery(resp);
    this.bpmReglas.postQuery(resp);
    this.bpmFlujos.bpmFlujosCampos.postQuery(resp);
  }

  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    super.addMantenimientoPorAlias(this.bpmFlujos.alias, this.bpmFlujos.getMantenimiento(1));
    super.addMantenimientoPorAlias(this.bpmReglas.alias, this.bpmReglas.getMantenimiento(2));
    super.addMantenimientoPorAlias(this.bpmFlujos.bpmFlujosCampos.alias, this.bpmFlujos.bpmFlujosCampos.getMantenimiento(3));

    // para adicionar otros entity bean super.addMantenimientoPorAlias('alias',mantenimiento);  pude ser de otros componentes
    super.grabar({ baseurl: environment.ZIMA_PROCESOS_API });
  }

  public crearDtoMantenimiento() {
    // No existe para el padre
  }

  public postCommit(resp: any) {
    this.bpmFlujos.postCommitEntityBean(resp, this.getDtoMantenimiento(this.bpmFlujos.alias));
    this.bpmReglas.postCommitEntityBean(resp, this.getDtoMantenimiento(this.bpmReglas.alias));
    this.bpmFlujos.bpmFlujosCampos.postCommitEntityBean(resp, this.getDtoMantenimiento(this.bpmFlujos.bpmFlujosCampos.alias));
  }


  /**Muestra lov de personas */
  mostrarLovBaseConocimiento(): void {
    this.lovBaseConocimiento.consultar();
    this.lovBaseConocimiento.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovBaseConocimientoSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.cbaseconocimiento = reg.registro.pk;
      this.mcampos.nbaseconocimiento = reg.registro.nombre;

      this.bpmFlujos.mfiltros.pk_cbaseconocimiento = reg.registro.pk;
      this.bpmFlujos.bpmFlujosCampos.mfiltros.pk_cbaseconocimiento = reg.registro.pk;
      this.bpmReglas.mfiltros.pk_cbaseconocimiento = reg.registro.pk;

      this.consultar();
    }
  }

}
