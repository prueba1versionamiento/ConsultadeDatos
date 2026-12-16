import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { SelectItem } from 'primeng/api';
import { LovActividadEconomicaComponent } from '@cima/modulos/personas/lov/actividadeconomica/componentes/lov.actividadEconomica.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';

@Component({
  selector: 'app-persona-detalle',
  template: `<app-lov-act-economica (eventoCliente)=fijarLovActividadPersonaSelec($event)></app-lov-act-economica>`,
  standalone: false
})
export class PersonaDetalleComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild(LovActividadEconomicaComponent, { static: false })
  private lovActividadEconomica: LovActividadEconomicaComponent;

  public ltipoidentificacion: SelectItem[] = [{ label: '...', value: null }];

  public ltipoactividad: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TperPersonaDetalle', 'DETALLE', true);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.tipoidentificaccatalogo = 7;
    this.registro.optlock = 0;
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.registro.tipodepersona = 'N';
    this.registro.csucursaling = this.appService.dtoServicios.mradicacion.csucursal;
    this.registro.cagenciaing = this.appService.dtoServicios.mradicacion.cagencia;
    this.registro.mdatos.nsucursal = this.appService.dtoServicios.mradicacion.nsucursal;
    this.registro.mdatos.nagencia = this.appService.dtoServicios.mradicacion.nagencia;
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
    const consulta = super.crearConsulta(this.entityBean, 'N', 't.nombre', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TperActividadEconomica', 'nombre', 'nactividadpersona', 'i.pk = t.cactividad');
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'nejecutivo', 'i.pk.cpersona = t.cpersonaejecutivo and i.pk.ccompania=t.pk.ccompania');
    consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.csucursal = t.csucursaling and i.pk.ccompania = t.pk.ccompania');
    consulta.addSubquery('TgenAgencia', 'nombre', 'nagencia', 'i.pk.csucursal = t.csucursaling and i.pk.cagencia = t.cagenciaing and i.pk.ccompania = t.pk.ccompania');
    consulta.addSubquery('TvisOperacion', 'pk', 'certificadoaportacion', 'i.pk.cpersona = t.pk.cpersona and i.cproducto = 3 and i.ctipoproducto = 1 and i.cestatus=\'ACT\'');
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
    this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    if (resp.TERCERAPERSONA != undefined && resp.TERCERAPERSONA) {
      this.registro.celular = resp.TERCERAPERSONA.celular;
    }

    super.postQueryEntityBean(resp);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.actualizar();
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  validaGrabar() {
    return super.validaGrabar('NO HA REALIZADO LA VALIDACIÓN DEL FORMULARIO [INFORMACION GENERAL]');
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  /**Muestra lov de actividad persona */
  public mostrarLovActividadPersona(): void {
    this.limpiarMensajes();
    if (this.estaVacio(this.registro.tipoactividad)) {
      super.mostrarMensajeError('TIPO DE ACTIVIDAD ECONÓNICA REQUERIDA');
      return;
    }
    this.lovActividadEconomica.mfiltros.tipoactividad = this.registro.tipoactividad;
    this.lovActividadEconomica.consultar();
    this.lovActividadEconomica.showDialog();
  }

  /**Retorno de lov de actividad persona. */
  public fijarLovActividadPersonaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cactividad = reg.registro.pk;
      this.registro.mdatos.nactividadpersona = reg.registro.nombre;
    }
  }

  public limpiarActEconomica() {
    this.registro.cactividad = null;
    this.registro.mdatos.nactividadpersona = null;
  }

  capturaIdentificacion() {
    const capturar = this.ltipoidentificacion.find(op => op.value === this.registro.tipoidentificacdetalle);
    if (capturar) {
      this.registro.mdatos.nidentificacion = capturar.label;
    }
  }

  capturaTipopActividad() {
    const capturar = this.ltipoactividad.find(op => op.value === this.registro.tipoactividad);
    if (capturar) {
      this.registro.mdatos.ntipoactividad = capturar.label;
    }
  }
}
