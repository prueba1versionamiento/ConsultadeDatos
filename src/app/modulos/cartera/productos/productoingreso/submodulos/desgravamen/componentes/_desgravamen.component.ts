import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';

import { DesgravamenCabeceraComponent } from '../../../submodulos/desgravamencabecera/componentes/_desgravamenCabecera.component';

@Component({
  selector: 'app-desgravamen',
  templateUrl: '_desgravamen.html',
  standalone: true,
  imports: [DesgravamenCabeceraComponent],
})
export class DesgravamenComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild(DesgravamenCabeceraComponent, { static: false })
  desgravamenCabeceraComponent: DesgravamenCabeceraComponent;


  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'CREADESGRAVAMEN', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    // No existe para el padre

  }

  ngAfterViewInit() {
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

  public selectRegistro(registro: any) {
    // No existe para el padre
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    // No existe para el padre
    return;
  }

  public fijarFiltrosConsulta() {
    // No existe para el padre
  }

  validaFiltrosConsulta(): boolean {
    // No existe para el padre
    return;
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


}
