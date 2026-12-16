import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { LovUsuariosComponent } from '../../../../../../../modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { LovActividadEconomicaComponent } from '../../../../../../../modulos/personas/lov/actividadeconomica/componentes/lov.actividadEconomica.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-persona-detalle',
  template: `<app-lov-act-economica (eventoCliente)=fijarLovActividadPersonaSelec($event)></app-lov-act-economica>
             <app-lov-usuarios (eventoCliente)=fijarLovEjecutivoSelec($event)></app-lov-usuarios>`,
  standalone: true,
  imports: [SharedModule, LovUsuariosComponent, LovActividadEconomicaComponent]
})
export class PersonaDetalleComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild(LovActividadEconomicaComponent, { static: false })
  private lovActividadEconomica: LovActividadEconomicaComponent;

  @ViewChild(LovUsuariosComponent, { static: false })
  private lovUsuariosComponent: LovUsuariosComponent;

  public ltipoidentificacion: SelectItem[] = [{ label: '...', value: null }];

  public ltipoactividad: SelectItem[] = [{ label: '...', value: null }];

  public lsegmento: SelectItem[] = [{ label: '...', value: null, disabled: null }];

  public lfuncionestatal: SelectItem[] = [{ label: '...', value: null }];

  public lzona: SelectItem[] = [{ label: '...', value: null }];

  public tieneemail = false;

  public lestatusfacta: SelectItem[] = [{ label: '...', value: null }];

  public lalternativatin: SelectItem[] = [{ label: '...', value: null }];

  public lindicios: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TthuPersonaDetalle', 'DETALLE', true);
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
    if (this.tran !== 1022) {
      this.crearDtoConsulta();
      super.consultar();
    }
  }

  public crearDtoConsulta(): Consulta {

    if (this.tran === 62) {
      this.entityBean = 'TperPersonaDetalle';
    }

    this.fijarFiltrosConsulta();

    const consulta = super.crearConsulta(this.entityBean, 'N', 't.nombre', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TperActividadEconomica', 'nombre', 'nactividadpersona', 'i.pk = t.cactividad');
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
    if (!this.estaVacio(this.registro.email)) {
      this.tieneemail = true;
    }

    for (var item in this.lsegmento) {
      this.lsegmento[item]['disabled'] = false;
    }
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

  /**Muestra lov de actividad persona */
  mostrarLovEjecutivo(): void {
    this.lovUsuariosComponent.showDialog();
  }

  /**Retorno de lov de actividad persona. */
  public fijarLovEjecutivoSelec(reg: any): void {
    /*   if (reg.registro !== undefined) {
        this.registro.cpersonaejecutivo = reg.registro.mdatos.cpersona;
        this.registro.mdatos.nejecutivo = reg.registro.mdatos.npersona;
      } */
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
