import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { LovPaisesComponent } from '@cima/modulos/generales/lov/paises/componentes/lov.paises.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';

@Component({
  selector: 'app-persona-juridica',
  template: '<app-lov-personas (eventoCliente)=fijarLovRepresentanteLegalSelec($event)></app-lov-personas><app-lov-paises (eventoCliente)="fijarLovPaisesSelec($event)"></app-lov-paises>',
  standalone: true,
  imports: [LovPersonasComponent, LovPaisesComponent],
})
export class PersonaJuridicaComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;

  @ViewChild(LovPaisesComponent, { static: false })
  private lovPaises: LovPaisesComponent;

  public lcumplimiento: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TperJuridica', 'JURIDICA', true);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
    this.llenarCumplimiento();
    this.mcampos.camposfecha.fcalificacionoficumpl = null;
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.optlock = 0;
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.registro.cpaisconstitucion = 'EC';
    this.registro.mdatos.npaisconstitucion = 'ECUADOR';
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
    const consulta = super.crearConsulta(this.entityBean, 'N', 't.pk.cpersona', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'nrepresentantelegal', 'i.pk.cpersona = t.cpersonarepresentantelegal and i.pk.ccompania = t.pk.ccompania ');
    consulta.addSubquery('TgenPais', 'nombre', 'npaisconstitucion', 'i.pk=t.cpaisconstitucion');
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
    if (!this.estaVacio(this.registro.finicioactividades)) {
      this.mcampos.fcalificacionoficumpl = this.integerToFormatoFechaISO(this.registro.fcalificacionoficumpl);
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

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  /**Muestra lov de personas */
  mostrarLovRepresentanteLegal(): void {
    this.lovPersonas.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovRepresentanteLegalSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cpersonarepresentantelegal = reg.registro.cpersona;
      this.registro.mdatos.nrepresentantelegal = reg.registro.nombre;
    }
  }

  mostrarLovPaises(): void {
    this.lovPaises.mfiltros.pk = 'EC';
    if (!this.lovPaises.consulto) {
      this.lovPaises.consultar();
    }
    this.lovPaises.showDialog();
  }

  fijarLovPaisesSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cpaisconstitucion = reg.registro.pk;
      this.registro.mdatos.npaisconstitucion = reg.registro.nombre;
    }
  }

  llenarCumplimiento() {
    this.lcumplimiento = [];
    this.lcumplimiento.push({ label: '...', value: null });
    this.lcumplimiento.push({ label: 'SI', value: 'SI' });
    this.lcumplimiento.push({ label: 'NO', value: 'NO' });
    this.lcumplimiento.push({ label: 'N/A', value: 'NA' });

  }

  enceraOficial() {
    if (!this.registro.tieneoficumpl) {
      this.registro.nombreoficumpl = null;
      this.registro.mdatos.fcalificacionoficumpl = null;
      this.registro.emailoficumpl = null;
      this.registro.telfoficumpl = null;
    }
  }
}
