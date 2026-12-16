import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../../personas/lov/personas/componentes/lov.personas.component';

import { PersonaJuridicaComponent } from './_personaJuridica.component';
import { PersonaDetalleComponent } from './_personaDetalle.component';
import { InformacionGeneralComponent } from './_informacionGeneral.component';
import { EmisorComponent } from './_emisor.component';
import { EmisorCalificacionComponent } from './tab/componentes/_emisorcalificacion.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-creacion-emisor',
  templateUrl: 'creacionEmisor.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent, EmisorCalificacionComponent, InformacionGeneralComponent, PersonaDetalleComponent, PersonaJuridicaComponent, EmisorComponent],
})
export class CreacionEmisorComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(PersonaJuridicaComponent, { static: true })
  personaJuridicaComponent: PersonaJuridicaComponent;

  @ViewChild(PersonaDetalleComponent, { static: true })
  personaDetalleComponent: PersonaDetalleComponent;

  @ViewChild(InformacionGeneralComponent, { static: true })
  informacionGeneralComponent: InformacionGeneralComponent;

  @ViewChild(EmisorComponent, { static: true })
  emisorComponent: EmisorComponent;

  @ViewChild(EmisorCalificacionComponent, { static: true })
  emisorCalificacionComponent: EmisorCalificacionComponent;

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;


  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'CREAEMISORES', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
    this.consultarCatalogos();
  }

  selectRegistro(registro: any) {
    // No existe para el padre
  }

  crearNuevo() {
    // No existe para el padre
  }

  actualizar() {
    // No existe para el padre
  }

  eliminar() {
    // No existe para el padre
  }

  cancelar() {
    // No existe para el padre
  }

  // Inicia CONSULTA *********************
  consultar() {
    if (this.estaVacio(this.mcampos.cpersona)) {
      this.mostrarMensajeError('PERSONA REQUERIDA');
      return;
    }
    this.crearDtoConsulta();
    super.consultar();
  }

  consultarAnterior() {
  }

  consultarSiguiente() {
  }

  public crearDtoConsulta() {
    this.fijarFiltrosConsulta();
    // Consulta datos.
    const conPersonaJuridica = this.personaJuridicaComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.personaJuridicaComponent.alias, conPersonaJuridica);

    const conPersonaDetalle = this.personaDetalleComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.personaDetalleComponent.alias, conPersonaDetalle);

    const conEmisor = this.emisorComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.emisorComponent.alias, conEmisor);

    const conEmisorCalificacion = this.emisorCalificacionComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.emisorCalificacionComponent.alias, conEmisorCalificacion);
  }

  private fijarFiltrosConsulta() {
    this.personaJuridicaComponent.fijarFiltrosConsulta();
    this.personaDetalleComponent.fijarFiltrosConsulta();
    this.emisorComponent.fijarFiltrosConsulta();
    this.emisorCalificacionComponent.fijarFiltrosConsulta();
  }

  validaFiltrosConsulta(): boolean {
    return this.personaJuridicaComponent.validaFiltrosRequeridos() && this.personaDetalleComponent.validaFiltrosRequeridos()
      && this.emisorComponent.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    this.personaJuridicaComponent.postQuery(resp);
    this.personaDetalleComponent.postQuery(resp);
    this.emisorComponent.postQuery(resp);
    this.emisorCalificacionComponent.postQuery(resp);
  }

  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento

    if (this.personaDetalleComponent.registro.email !== undefined && this.personaDetalleComponent.registro.email !== null) {
      this.personaDetalleComponent.registro.email = String(this.personaDetalleComponent.registro.email).replaceAll(" ", "");
    }

    super.addMantenimientoPorAlias(this.personaJuridicaComponent.alias, this.personaJuridicaComponent.getMantenimiento(1));
    super.addMantenimientoPorAlias(this.personaDetalleComponent.alias, this.personaDetalleComponent.getMantenimiento(2));
    super.addMantenimientoPorAlias(this.emisorComponent.alias, this.emisorComponent.getMantenimiento(3));
    super.addMantenimientoPorAlias(this.emisorCalificacionComponent.alias, this.emisorCalificacionComponent.getMantenimiento(4));
    this.rqMantenimiento.c_pk_cpersona = this.personaDetalleComponent.registro.pk.cpersona;

    super.grabar();
  }

  public crearDtoMantenimiento() {
    // No existe para el padre
  }

  validaGrabar() {
    return this.personaJuridicaComponent.validaGrabar() && this.personaDetalleComponent.validaGrabar()
      && this.emisorComponent.validaGrabar() && this.emisorCalificacionComponent.validaGrabar();
  }

  public postCommit(resp: any) {
    this.personaJuridicaComponent.postCommitEntityBean(resp, this.getDtoMantenimiento(this.personaJuridicaComponent.alias));
    this.personaDetalleComponent.postCommitEntityBean(resp, this.getDtoMantenimiento(this.personaDetalleComponent.alias));
    this.emisorComponent.postCommitEntityBean(resp, this.getDtoMantenimiento(this.emisorComponent.alias));
    this.emisorCalificacionComponent.postCommitEntityBean(resp, this.getDtoMantenimiento(this.emisorComponent.alias));
  }


  /**Muestra lov de personas */
  mostrarLovPersonas(): void {
    this.lovPersonas.mfiltros.tipodepersona = 'J';
    if (this.tran === 7) {
      this.lovPersonas.mfiltrosesp.csocio = 'is not null';
    }
    this.lovPersonas.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovPersonasSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.cpersona = reg.registro.cpersona;
      this.mcampos.npersona = reg.registro.nombre;

      this.personaJuridicaComponent.mfiltros.pk_cpersona = reg.registro.cpersona;
      this.personaDetalleComponent.mfiltros.pk_cpersona = reg.registro.cpersona;
      this.emisorComponent.mfiltros.cpersona = reg.registro.cpersona;
      this.emisorCalificacionComponent.mfiltrosesp.pk = `in(select i.pk from TtesEmisor i where t.pk = i.pk and i.cpersona = ${reg.registro.cpersona} )`;
      this.consultar();
    }
  }

  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();

    const conTipoIdenti = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 9372 }, { pk_cdetalle: 'in(\'R\')' }, null);
    this.addConsultaCatalogos('TIPOIDENT', conTipoIdenti, this.personaDetalleComponent.ltipoidentificacion, super.llenaListaCatalogo, 'pk.cdetalle');

    const conTipoEmi = super.crearConsulta('TtesTipoEmisor', 'Y', 't.nombre', { activo: true }, null, null);
    conTipoEmi.cantidad = 100;
    this.addConsultaCatalogos('TIPOEMISOR', conTipoEmi, this.emisorComponent.ltipo, super.llenaListaCatalogo, 'pk');

    const conClasificacionEmi = super.crearConsulta('TtesClasificacionEmisor', 'Y', 't.nombre', { activo: true }, null, null);
    conClasificacionEmi.cantidad = 100;
    this.addConsultaCatalogos('CLASIFICAEMISOR', conClasificacionEmi, this.emisorComponent.lclasificacion, super.llenaListaCatalogo, 'pk');

    const conEntidadesExterior = super.crearConsulta('TtesEntidadesFinanExterior', 'Y', 't.nombre', { activo: true }, null, null);
    conEntidadesExterior.cantidad = 100;
    this.addConsultaCatalogos('ENTIDADEXT', conEntidadesExterior, this.emisorComponent.lentidadexterna, super.llenaListaCatalogo, 'pk');

    const conCalificacionEmi = super.crearConsulta('TtesCalificacionEmisor', 'Y', 't.sp', {}, null, null);
    conCalificacionEmi.cantidad = 100;
    this.addConsultaCatalogos('CALIFICACIONEMISOR', conCalificacionEmi, this.emisorCalificacionComponent.lcalificacionemisor, super.llenaListaCatalogo, 'pk');

    const conClasificadoraRiesgo = super.crearConsulta('TtesCalificadorasRiesgo', 'Y', 't.nombre', { activo: true }, null, null);
    conClasificadoraRiesgo.cantidad = 100;
    this.addConsultaCatalogos('CALIFICADORASRIESGO', conClasificadoraRiesgo, this.emisorCalificacionComponent.lcalificadorariesgo, super.llenaListaCatalogo, 'pk');

    const conClasificacionRiesgo = super.crearConsulta('TtesCalificacionRiesgo', 'Y', 't.pk', { activo: true }, null, null);
    conClasificacionRiesgo.cantidad = 100;
    this.addConsultaCatalogos('CALIFICACIONRIESGO', conClasificacionRiesgo, this.emisorCalificacionComponent.lcalificacionriesgo, super.llenaListaCatalogo, 'pk');

    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos(resp) {
    this.emisorCalificacionComponent.lcalificacionemisor = [{ label: '...', value: null }];
    this.emisorCalificacionComponent.lcalificacionriesgo = [{ label: '...', value: null }];

    if (!this.estaVacio(resp.CALIFICACIONEMISOR)) {
      for (const item of resp.CALIFICACIONEMISOR) {
        this.emisorCalificacionComponent.lcalificacionemisor.push({ label: item.sp, value: item.pk });
      }
    }

    if (!this.estaVacio(resp.CALIFICACIONRIESGO)) {
      for (const item of resp.CALIFICACIONRIESGO) {
        this.emisorCalificacionComponent.lcalificacionriesgo.push({ label: item.pk + " - " + item.nombre, value: item.pk });
      }
    }
  }

}
