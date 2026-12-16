import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovTransaccionesComponent } from '@cima/modulos/generales/lov/transacciones/componentes/lov.transacciones.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { LovBpmGruposComponent } from '@cima/modulos/bpm/lov/bpmgrupos/componentes/lov.bpmgrupos.component';
import { LovNotificacionesComponent } from '@cima/modulos/generales/lov/notificaciones/componentes/lov.notificaciones.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-bpm-tareas',
  templateUrl: '_bpmTareas.html',
  standalone: true,
  imports: [SharedModule, LovTransaccionesComponent, LovUsuariosComponent, LovBpmGruposComponent, LovNotificacionesComponent],
})
export class BpmTareasComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovTransaccionesComponent, { static: false })
  private lovtransacciones: LovTransaccionesComponent;

  @ViewChild(LovUsuariosComponent, { static: false })
  private lovusuarios: LovUsuariosComponent;

  @ViewChild(LovBpmGruposComponent, { static: false })
  private lovGrupos: LovBpmGruposComponent;

  @ViewChild('asigancionmail', { static: false })
  private lovNotificacionesAsignacion: LovNotificacionesComponent;

  @ViewChild('smscliente', { static: false })
  private lovNotificacionesClientesms: LovNotificacionesComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TbpmDefinicionTarea', 'DEFINICIONTAREAS', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    if (this.estaVacio(this.mfiltros.pk_cbaseconocimiento)) {
      this.mostrarMensajeError('BASE DE CONOCIMIENTO REQUERIDO');
      return;
    }
    super.crearNuevo();
    this.registro.optlock = 0;
    this.registro.pk.cbaseconocimiento = this.mfiltros.pk_cbaseconocimiento;
    this.registro.pk.cproceso = this.mfiltros.pk_cproceso;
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
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.ctareadefinicion', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenTransaccion', 'nombre', 'ntransaccion', 'i.pk.cmodulo = t.cmodulo and i.pk.ctransaccion = t.ctransaccion');
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.ccompania=' + this.appService.dtoServicios.mradicacion.ccompania + ' and i.pk.cpersona=(select ud.cpersona from TsegUsuarioDetalle ud where t.cactor=ud.pk.cusuario and ud.pk.ccompania=i.pk.ccompania)');
    consulta.addSubquery('TbpmGrupos', 'nombre', 'ngrupo', 'i.pk=t.cgrupo');
    consulta.addSubquery('TgenNotificaciones', 'asunto', 'asunto', 'i.pk=t.cmensajeasignacion');
    consulta.addSubquery('TgenNotificaciones', 'asunto', 'asuntocliente', 'i.pk=t.cmensajeclienteaprobadosms');
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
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

  /**Muestra lov de transacciones */
  mostrarLovTransacciones(): void {
    this.lovtransacciones.showDialog();
  }

  /**Retorno de lov de transacciones. */
  fijarLovTransaccionesSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.mdatos.ntransaccion = reg.registro.nombre;
      this.registro.cmodulo = reg.registro.pk.cmodulo;
      this.registro.ctransaccion = reg.registro.pk.ctransaccion;
    }
  }

  /**Muestra lov de usuarios */
  mostrarLovUsuarios(): void {
    this.lovusuarios.mfiltros.usuariobpm = true;
    this.lovusuarios.showDialog();
  }

  /**Retorno de lov de usuarios. */
  fijarLovUsuariosSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cactor = reg.registro.mdatos.cusuario;
      this.registro.mdatos.npersona = reg.registro.mdatos.npersona;

      // Encera grupo
      this.registro.cgrupo = null;
      this.registro.mdatos.ngrupo = null;
    }
  }

  /**Muestra lov de grupos de bpm */
  mostrarLovGrupos(): void {
    this.lovGrupos.showDialog();
  }

  /**Retorno de lov de grupos de bpm. */
  fijarLovGruposSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cgrupo = reg.registro.pk;
      this.registro.mdatos.ngrupo = reg.registro.nombre;

      // Encera grupo
      this.registro.cactor = null;
      this.registro.mdatos.npersona = null;
    }
  }

  /**Muestra lov de plantillas de notificaciones */
  mostrarLovNotificaciones(): void {
    this.lovNotificacionesAsignacion.mdesabilitaFiltros['cmodulo'] = true;
    this.lovNotificacionesAsignacion.mfiltros.cmodulo = this.mcampos.cmodulo;
    this.lovNotificacionesAsignacion.consultar();
    this.lovNotificacionesAsignacion.showDialog();
  }

  /**Retorno de lov de plantillas de notificaciones. */
  fijarLovNotificacionesSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cmensajeasignacion = reg.registro.pk;
      this.registro.mdatos.asunto = reg.registro.asunto;
    }
  }

  /**Muestra lov de plantillas de notificaciones */
  mostrarLovNotificacionesCliente(): void {
    this.lovNotificacionesClientesms.mdesabilitaFiltros['cmodulo'] = true;
    this.lovNotificacionesClientesms.mfiltros.cmodulo = this.mcampos.cmodulo;
    this.lovNotificacionesClientesms.consultar();
    this.lovNotificacionesClientesms.showDialog();
  }

  /**Retorno de lov de plantillas de notificaciones. */
  fijarLovNotificacionesClienteSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cmensajeclienteaprobadosms = reg.registro.pk;
      this.registro.mdatos.asuntocliente = reg.registro.asunto;
    }
  }

  cambiaAprobar() {
    if (!this.registro.esaprobar) {
      this.registro.msgaprobar = null;
    }
  }

  cambiaNegar() {
    if (!this.registro.esnegar) {
      this.registro.msgnegar = null;
    }
  }

  cambiaCorrecc() {
    if (!this.registro.escorrecciones) {
      this.registro.msgcorrecciones = null;
    }
  }

}
