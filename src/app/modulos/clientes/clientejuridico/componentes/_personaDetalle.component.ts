import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovSectorInstitucionalComponent } from '@cima/modulos/personas/lov/sectorinstitucional/componentes/lov.sectorInstitucional.component';

@Component({
  selector: 'app-persona-detalle-jur',
  template: ``,
  standalone: true
})
export class PersonaDetalleComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild(LovSectorInstitucionalComponent, { static: false })
  private lovsectorinstitucional: LovSectorInstitucionalComponent;

  public lsegmento: SelectItem[] = [{ label: '...', value: null }];

  public lfuncionestatal: SelectItem[] = [{ label: '...', value: null }];

  public lzona: SelectItem[] = [{ label: '...', value: null }];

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
    this.registro.optlock = 0;
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.registro.tipodepersona = 'J';
    this.registro.tipoidentificaccatalogo = 7;
    this.registro.tipoidentificacdetalle = 'R';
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
    consulta.addSubquery('TgenCompania', 'cpersona', 'cpersonacompania', 'i.pk = t.pk.ccompania');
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
