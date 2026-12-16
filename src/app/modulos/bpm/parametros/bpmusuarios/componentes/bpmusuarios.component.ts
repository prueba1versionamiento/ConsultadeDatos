import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovBpmGruposComponent } from '../../../../bpm/lov/bpmgrupos/componentes/lov.bpmgrupos.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-bpm-usuarios',
  templateUrl: 'bpmusuarios.html',
  standalone: true,
  imports: [SharedModule, LovBpmGruposComponent, LovUsuariosComponent],
})
export class BpmUsuariosComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovBpmGruposComponent, { static: false })
  private lovGrupos: LovBpmGruposComponent;

  @ViewChild(LovUsuariosComponent, { static: false })
  private lovUsuarios: LovUsuariosComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TbpmUsuarioGrupos', 'USUARIOGRUPOS', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    if (this.estaVacio(this.mfiltros.pk_cgrupo)) {
      this.mostrarMensajeError('GRUPO REQUERIDO');
      return;
    }
    super.crearNuevo();
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.registro.pk.cgrupo = this.mfiltros.pk_cgrupo;
    this.registro.mdatos.ngrupo = this.mcampos.ngrupo;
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
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cgrupo', this.mfiltros, this.mfiltrosesp);
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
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

  /**Muestra lov de grupos de bpm */
  mostrarLovGrupos(): void {
    this.lovGrupos.showDialog();
  }

  /**Retorno de lov de grupos de bpm. */
  fijarLovGruposSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltros.pk_cgrupo = reg.registro.pk;
      this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
      this.mcampos.ngrupo = reg.registro.nombre;
      this.consultar();
    }
  }

  /**Muestra lov de usuarios */
  mostrarLovUsuarios(): void {
    // this.lovUsuarios.mfiltros.usuariobpm = true;
    this.lovUsuarios.showDialog();
  }

  /**Retorno de lov de usuarios. */
  fijarLovUsuariosSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.pk.cusuario = reg.registro.mdatos.cusuario;
      this.registro.mdatos.npersona = reg.registro.mdatos.npersona;
    }
  }

}
