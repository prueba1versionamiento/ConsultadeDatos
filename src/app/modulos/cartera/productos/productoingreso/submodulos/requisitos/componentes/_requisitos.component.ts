import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovRequisitosComponent } from '../../../../../lov/requisitos/componentes/lov.requisitos.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-requisitos',
  templateUrl: '_requisitos.html',
  standalone: true,
  imports: [SharedModule, LovRequisitosComponent],
})
export class RequisitosComponent extends BaseComponent implements OnInit, AfterViewInit {
  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovRequisitosComponent, { static: false })
  private lovrequisitos: LovRequisitosComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcarProductoRequisitos', 'PRODUCTOREQUISITO', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();

  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    if (!this.validaFiltrosRequeridos()) {
      return;
    }
    super.crearNuevo();
    this.registro.optlock = 0;
    this.registro.activo = false;
    this.registro.opcional = false;
    this.registro.pk.cmodulo = this.mfiltros.pk_cmodulo;
    this.registro.pk.cproducto = this.mfiltros.pk_cproducto;
    this.registro.pk.ctipoproducto = this.mfiltros.pk_ctipoproducto;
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
    if (!this.validaFiltrosRequeridos()) {
      return;
    }
    this.crearDtoConsulta();
    super.consultar();
  }

  public consultarAnterior() {
    if (!this.validaFiltrosRequeridos()) {
      return;
    }
    super.consultarAnterior();
  }

  public consultarSiguiente() {
    if (!this.validaFiltrosRequeridos()) {
      return;
    }
    super.consultarSiguiente();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.crequisito', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TcarRequisitos', 'nombre', 'nombre', 'i.pk = t.pk.crequisito');
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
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

  /**Muestra lov de requisitos */
  mostrarlovrequisitos(): void {
    this.lovrequisitos.showDialog();
  }


  /**Retorno de lov de requisitos. */
  fijarLovRequisitosSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.mdatos.nombre = reg.registro.nombre;
      this.registro.pk.crequisito = reg.registro.pk;

    }
  }

}
