import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';

import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-aseguradora',
  templateUrl: 'aseguradora.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent],
})
export class AseguradoraComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovPersonasComponent, { static: false })
  private lovpersonas: LovPersonasComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcarAseguradora', 'ASEGURADORA', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);

  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.registro.cpersona = this.mfiltros.cpersona;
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
  public ejecutarCons(event) {
    this.consultar();
  }
  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    //    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp);
    consulta.cantidad = 50;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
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

  /**Muestra lov de personas */
  mostrarlovpersonas(): void {
    this.lovpersonas.showDialog();
  }


  /**Retorno de lov de personas. */
  fijarLovPersonasSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.nombre = reg.registro.nombre;
      this.mfiltros.cpersona = reg.registro.cpersona;

    }
  }

}
