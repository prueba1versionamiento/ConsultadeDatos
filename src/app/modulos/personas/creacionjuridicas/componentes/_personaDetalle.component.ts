import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovActividadEconomicaComponent } from '../../../personas/lov/actividadeconomica/componentes/lov.actividadEconomica.component';
import { LovSectorInstitucionalComponent } from '../../lov/sectorinstitucional/componentes/lov.sectorInstitucional.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';

@Component({
  selector: 'app-persona-detalle-jur',
  template: `<app-lov-act-economica (eventoCliente)=fijarLovActividadPersonaSelec($event)></app-lov-act-economica>
             <app-lov-usuarios (eventoCliente)=fijarLovEjecutivoSelec($event)></app-lov-usuarios>
             <app-lov-sectorinstitucional (eventoLovSectInstit)="fijarLovSectorInstitucional($event)"></app-lov-sectorinstitucional>`,
  standalone: true,
  imports: [LovActividadEconomicaComponent, LovUsuariosComponent, LovSectorInstitucionalComponent],
})
export class PersonaDetalleComponent extends BaseComponent implements OnInit, AfterViewInit {

  public ltipoidentificacion: SelectItem[] = [{ label: '...', value: null }];

  @ViewChild(LovActividadEconomicaComponent, { static: false })
  private lovActividadEconomica: LovActividadEconomicaComponent;

  @ViewChild(LovUsuariosComponent, { static: false })
  private lovUsuariosComponent: LovUsuariosComponent;

  @ViewChild(LovSectorInstitucionalComponent, { static: false })
  private lovsectorinstitucional: LovSectorInstitucionalComponent;

  public lsegmento: SelectItem[] = [{ label: '...', value: null }];

  public lfuncionestatal: SelectItem[] = [{ label: '...', value: null }];

  public lzona: SelectItem[] = [{ label: '...', value: null }];

  public lestatusfacta: SelectItem[] = [{ label: '...', value: null }];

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
    this.registro.tipodepersona = 'J';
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
    consulta.addSubquery('TperSectorInstitucional', 'nombre', 'nsectorinstit', 'i.pk = t.csectorinstitucional');
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'nejecutivo', 'i.pk.cpersona = t.cpersonaejecutivo and i.pk.ccompania=t.pk.ccompania');
    consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.csucursal = t.csucursaling and i.pk.ccompania = t.pk.ccompania');
    consulta.addSubquery('TgenAgencia', 'nombre', 'nagencia', 'i.pk.csucursal = t.csucursaling and i.pk.cagencia = t.cagenciaing and i.pk.ccompania = t.pk.ccompania');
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
    return super.validaGrabar('NO HA REALIZADADO LA VALIDACIÓN DEL FORMULARIO [INFORMACION GENERAL]');
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }

  /**Muestra lov de actividad persona */
  public mostrarLovActividadPersona(): void {
    this.lovActividadEconomica.mfiltros.tipoactividad = 'E';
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

  /**Muestra lov de actividad persona */
  mostrarLovEjecutivo(): void {
    this.lovUsuariosComponent.showDialog();
  }

  /**Retorno de lov de actividad persona. */
  public fijarLovEjecutivoSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cpersonaejecutivo = reg.registro.mdatos.cpersona;
      this.registro.mdatos.nejecutivo = reg.registro.mdatos.npersona;
    }
  }

  mostrarLovSectorInstitucional(): void {
    if (!this.lovsectorinstitucional.consulto) {
      this.lovsectorinstitucional.consultar();
    }
    this.lovsectorinstitucional.showDialog();
  }

  fijarLovSectorInstitucional(reg: any): void {
    if (!this.estaVacio(reg)) {
      this.registro.csectorinstitucional = reg.registro.pk;
      this.registro.mdatos.nsectorinstit = reg.registro.nombre;
    }
  }


}
