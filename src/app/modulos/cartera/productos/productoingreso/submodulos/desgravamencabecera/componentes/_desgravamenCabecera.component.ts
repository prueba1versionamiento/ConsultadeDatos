import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';

import { LovAseguradoraComponent } from '../../../../../lov/aseguradora/componentes/lov.aseguradora.component';
import { LovAseguradoraTipoSeguroComponent } from '../../../../../lov/aseguradoratiposeguro/componentes/lov.aseguradoraTipoSeguro.component';

import { DesgravamenDetalleComponent } from '../../../submodulos/desgravamendetalle/componentes/_desgravamenDetalle.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-desgravamen-cabecera',
  templateUrl: '_desgravamenCabecera.html',
  standalone: true,
  imports: [SharedModule, LovAseguradoraComponent, LovAseguradoraTipoSeguroComponent, DesgravamenDetalleComponent],
})
export class DesgravamenCabeceraComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild(LovAseguradoraComponent, { static: false })
  private lovaseguradora: LovAseguradoraComponent;

  @ViewChild(LovAseguradoraTipoSeguroComponent, { static: false })
  private lovtiposeguro: LovAseguradoraTipoSeguroComponent;

  @ViewChild(DesgravamenDetalleComponent, { static: false })
  desgravamenDetalleComponent: DesgravamenDetalleComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcarSegDesgravamen', 'DESGRAVAMENCABECERA', true, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();

  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.pk.cmodulo = this.mfiltros.pk_cmodulo;
    this.registro.pk.cproducto = this.mfiltros.pk_cproducto;
    this.registro.pk.ctipoproducto = this.mfiltros.pk_ctipoproducto;

  }

  actualizar() {
    this.desgravamenDetalleComponent.aseguradora = this.registro.pk.caseguradora;
    this.desgravamenDetalleComponent.tipoSeguro = this.registro.pk.ctiposeguro;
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.ctipoproducto', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TcarAseguradora', 'comentario', 'nombre', 'i.pk = t.pk.caseguradora');
    consulta.addSubquery('TcarTipoSeguro', 'nombre', 'tnombre', 'i.pk = t.pk.ctiposeguro');
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
    // this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.mfiltros.pk_cmodulo = 7;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  habilitarEdicion() {
    if (!this.validaFiltrosRequeridos()) {
      return;
    }
    return super.habilitarEdicion();
  }


  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    this.desgravamenDetalleComponent.aseguradora = undefined;
    this.desgravamenDetalleComponent.tipoSeguro = undefined;
    if (this.registro.pk.caseguradora !== undefined) {
      this.desgravamenDetalleComponent.aseguradora = this.registro.pk.caseguradora;
      this.desgravamenDetalleComponent.tipoSeguro = this.registro.pk.ctiposeguro;
    }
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

  /**Muestra lov de aseguradora */
  mostrarlovaseguradora(): void {
    this.lovaseguradora.showDialog();
  }


  /**Retorno de lov de aseguradora. */
  fijarLovAseguradoraSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.mdatos.nombre = reg.registro.mdatos.nnombre;
      this.registro.pk.caseguradora = reg.registro.pk;

    }
  }

  /**Muestra lov de tipo seguro */
  mostrarlovtipoSeguro(): void {
    if (this.registro.pk.caseguradora === undefined) {
      this.mostrarMensajeError('ASEGURADORA REQUERIDA');
      return;
    }

    this.lovtiposeguro.showDialog(this.registro.pk.caseguradora);
  }


  /**Retorno de lov de tipo seguro. */
  fijarLovTipoSeguroSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.mdatos.tnombre = reg.registro.mdatos.tnombre;
      this.registro.pk.ctiposeguro = reg.registro.pk.ctiposeguro;

    }
  }

}
