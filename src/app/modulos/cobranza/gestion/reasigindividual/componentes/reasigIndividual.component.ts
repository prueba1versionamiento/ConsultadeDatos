import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { PickListModule } from 'primeng/picklist';
@Component({
  selector: 'app-reasig-indiv',
  templateUrl: 'reasigIndividual.html',
  standalone: true,
  imports: [SharedModule, PickListModule, LovUsuariosComponent],
})
export class ReasigIndividualComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('asesororigen', { static: false })
  private lovUsuariosOrigen: LovUsuariosComponent;

  @ViewChild('asesordestino', { static: false })
  private lovUsuariosDestino: LovUsuariosComponent;

  public lasignaciones = [];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'LOPEASIGNACION', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
  }

  crearNuevo() {

  }

  actualizar() {
    //
  }

  eliminar() {
    //
  }

  cancelar() {
    //
  }

  public selectRegistro(registro: any) {
    //
  }

  consultar() {
    this.cambiaAsignar();
    this.crearDtoConsulta();

    this.rqConsulta.CODIGOCONSULTA = 'COBCONSOPEASIGNACION';
    this.rqConsulta.cpersonaorigen = this.mfiltros.cpersonaorigen;
    this.rqConsulta.coperacion = this.mfiltros.coperacion;
    this.rqConsulta.sinasignar = this.mfiltros.sinasignar;
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    const consulta = super.crearConsulta(this.entityBean, 'Y', '', this.mfiltros, this.mfiltrosesp);
    consulta.cantidad = 10;
    this.addConsulta(consulta);
    return consulta;
  }

  validaFiltrosConsulta(): boolean {
    if (!this.validaFiltrosRequeridos()) {
      this.mostrarMensajeError('FILTROS DE CONSULTA REQUERIDOS');
      return false;
    }
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }

  grabar(): void {
    if (this.estaVacio(this.mfiltros.cpersonadestino)) {
      this.mostrarMensajeError('GESTOR DESTINO REQUERIDO');
      return;
    }
    this.rqMantenimiento.lasignaciones = this.lasignaciones;
    this.rqMantenimiento.cpersonadestino = this.mfiltros.cpersonadestino;
    super.grabar();
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
    if (resp.cod === 'OK') {
      this.lasignaciones = [];
    }
  }

  mostrarLovUsuariosOrigen(): void {
    this.lovUsuariosOrigen.showDialog();
  }

  fijarLovUsuariosOrigenSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltros.cpersonaorigen = reg.registro.mdatos.cpersona;
      this.mcampos.npersonaorigen = reg.registro.mdatos.npersona;
    }
  }

  mostrarLovUsuariosDestino(): void {
    this.lovUsuariosDestino.showDialog();
  }

  fijarLovUsuariosDestinoSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltros.cpersonadestino = reg.registro.mdatos.cpersona;
      this.mcampos.npersonadestino = reg.registro.mdatos.npersona;
    }
  }

  public cambiaAsignar() {
    if (this.mfiltros.sinasignar) {
      this.mfiltros.cpersonaorigen = null;
      this.mcampos.npersonaorigen = null;
      this.mfiltros.coperacion = null;
    }
  }

}
