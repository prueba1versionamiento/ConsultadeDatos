import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../../personas/lov/personas/componentes/lov.personas.component';
import { CatalogoDetalleComponent } from '../../../generales/catalogos/componentes/_catalogoDetalle.component';

import { PersonaNaturalComponent } from '../../creacionnaturales/submodulos/infgeneral/componentes/_personaNatural.component';
import { PersonaDetalleComponent } from '../../creacionnaturales/submodulos/infgeneral/componentes/_personaDetalle.component';
import { InformacionGeneralComponent } from '../../creacionnaturales/submodulos/infgeneral/componentes/_informacionGeneral.component';
import { PersonaDireccionComponent } from '../../creacionnaturales/submodulos/direccion/componentes/_personaDireccion.component';
import { PersonaTrabajoComponent } from '../../creacionnaturales/submodulos/trabajo/componentes/_personaTrabajo.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-creacion-rapida-naturales',
  templateUrl: 'creacionRapidaNaturales.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent,
    InformacionGeneralComponent, PersonaDetalleComponent, PersonaNaturalComponent, PersonaDireccionComponent, PersonaTrabajoComponent],
})
export class CreacionRapidaNaturalesComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(PersonaNaturalComponent, { static: true })
  personaNaturalComponent: PersonaNaturalComponent;

  @ViewChild(PersonaDetalleComponent, { static: true })
  personaDetalleComponent: PersonaDetalleComponent;

  @ViewChild(InformacionGeneralComponent, { static: false })
  informacionGeneralComponent: InformacionGeneralComponent;

  @ViewChild(PersonaDireccionComponent, { static: true })
  personaDireccionComponent: PersonaDireccionComponent;

  @ViewChild(PersonaTrabajoComponent, { static: true })
  personaTrabajoComponent: PersonaTrabajoComponent;

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;
  private catalogoDetalle: CatalogoDetalleComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'CREANATURALES', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);
    this.consultarCatalogos();
  }

  ngAfterViewInit() {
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
    const conPersonaNatural = this.personaNaturalComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.personaNaturalComponent.alias, conPersonaNatural);

    const conPersonaDetalle = this.personaDetalleComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.personaDetalleComponent.alias, conPersonaDetalle);

    const conPersonaDireccion = this.personaDireccionComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.personaDireccionComponent.alias, conPersonaDireccion);

    const conPersonaTrabajo = this.personaTrabajoComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.personaTrabajoComponent.alias, conPersonaTrabajo);

  }

  private fijarFiltrosConsulta() {
    this.personaNaturalComponent.fijarFiltrosConsulta();
    this.personaDetalleComponent.fijarFiltrosConsulta();
    this.personaDireccionComponent.fijarFiltrosConsulta();
    this.personaTrabajoComponent.fijarFiltrosConsulta();
  }

  validaFiltrosConsulta(): boolean {
    return this.personaNaturalComponent.validaFiltrosRequeridos() && this.personaDetalleComponent.validaFiltrosRequeridos()
      && this.personaDireccionComponent.validaFiltrosRequeridos() && this.personaTrabajoComponent.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    this.personaNaturalComponent.postQuery(resp);
    this.personaDetalleComponent.postQuery(resp);
    this.personaDireccionComponent.postQuery(resp);
    this.personaTrabajoComponent.postQuery(resp);
    this.informacionGeneralComponent.cargacomponente = true;
  }

  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento

    var trimIdentificacion = this.personaDetalleComponent.registro.identificacion.replace(/\s/g, "");
    if (trimIdentificacion.length < 5) {
      return this.mostrarMensajeError("LONGITUD DE CAMPO IDENTIFICACIÓN NO PUEDE SER MENOR A 5 CARACTERES");
    }

    if (this.personaDetalleComponent.registro.email !== undefined && this.personaDetalleComponent.registro.email !== null) {
      this.personaDetalleComponent.registro.email = String(this.personaDetalleComponent.registro.email).replaceAll(" ", "");
    }

    super.addMantenimientoPorAlias(this.personaNaturalComponent.alias, this.personaNaturalComponent.getMantenimiento(1));
    super.addMantenimientoPorAlias(this.personaDetalleComponent.alias, this.personaDetalleComponent.getMantenimiento(2));
    super.addMantenimientoPorAlias(this.personaDireccionComponent.alias, this.personaDireccionComponent.getMantenimiento(3));
    super.addMantenimientoPorAlias(this.personaTrabajoComponent.alias, this.personaTrabajoComponent.getMantenimiento(4));

    this.rqMantenimiento.c_pk_cpersona = this.personaDetalleComponent.registro.pk.cpersona;

    // para adicionar otros entity bean super.addMantenimientoPorAlias('alias',mantenimiento);  pude ser de otros componentes
    super.grabar();
  }

  public crearDtoMantenimiento() {
    // No existe para el padre
  }

  validaGrabar() {
    return this.personaNaturalComponent.validaGrabar() && this.personaDetalleComponent.validaGrabar() &&
      this.personaDireccionComponent.validaGrabar() && this.personaTrabajoComponent.validaGrabar();
  }

  public postCommit(resp: any) {
    this.personaNaturalComponent.postCommitEntityBean(resp, this.getDtoMantenimiento(this.personaNaturalComponent.alias));
    this.personaDetalleComponent.postCommitEntityBean(resp, this.getDtoMantenimiento(this.personaDetalleComponent.alias));
    this.personaDireccionComponent.postCommitEntityBean(resp, this.getDtoMantenimiento(this.personaDireccionComponent.alias));
    this.personaTrabajoComponent.postCommitEntityBean(resp, this.getDtoMantenimiento(this.personaTrabajoComponent.alias));
  }

  /**Muestra lov de personas */
  mostrarLovPersonas(): void {
    this.lovPersonas.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovPersonasSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.informacionGeneralComponent.cargacomponente = false;
      this.mcampos.cpersona = reg.registro.cpersona;
      this.mcampos.npersona = reg.registro.nombre;

      this.personaNaturalComponent.mfiltros.pk_cpersona = reg.registro.cpersona;
      this.personaDetalleComponent.mfiltros.pk_cpersona = reg.registro.cpersona;
      this.personaDireccionComponent.mfiltros.pk_cpersona = reg.registro.cpersona;
      this.personaTrabajoComponent.mfiltros.pk_cpersona = reg.registro.cpersona;

      this.consultar();
    }
  }

  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();

    const consSegmento = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 16 }, {}, { clegal: 'MAN' });
    consSegmento.cantidad = 50;
    this.addConsultaCatalogos('SEGMENTO', consSegmento, this.personaDetalleComponent.lsegmento, super.llenaListaCatalogo, 'pk.cdetalle');

    this.catalogoDetalle = new CatalogoDetalleComponent(this.router, this.appService);

    this.catalogoDetalle.mfiltros.pk_ccatalogo = 7;
    this.catalogoDetalle.mfiltrosesp.pk_cdetalle = 'not in(\'R\')';
    const conTipIdentificaicon = this.catalogoDetalle.crearDtoConsulta();
    this.addConsultaCatalogos('TIPOIDENT', conTipIdentificaicon, this.personaDetalleComponent.ltipoidentificacion, super.llenaListaCatalogo, 'pk.cdetalle');
    this.catalogoDetalle.mfiltrosesp.pk_cdetalle = null;

    this.catalogoDetalle.mfiltros.pk_ccatalogo = 15;
    const conTipActividad = this.catalogoDetalle.crearDtoConsulta();
    this.addConsultaCatalogos('TIPACTIV', conTipActividad, this.personaDetalleComponent.ltipoactividad, super.llenaListaCatalogo, 'pk.cdetalle');

    this.catalogoDetalle.mfiltros.pk_ccatalogo = 9;
    const conTipDireccion = this.catalogoDetalle.crearDtoConsulta();
    this.addConsultaCatalogos('TIPDIRECCION', conTipDireccion, this.personaDireccionComponent.ltipodireccion, super.llenaListaCatalogo, 'pk.cdetalle');

    this.catalogoDetalle.mfiltros.pk_ccatalogo = 211;
    const conEstadoCivil = this.catalogoDetalle.crearDtoConsulta();
    this.addConsultaCatalogos('ESTADOCIVIL', conEstadoCivil, this.personaNaturalComponent.lestadocivil, super.llenaListaCatalogo, 'pk.cdetalle');

    this.catalogoDetalle.mfiltros.pk_ccatalogo = 8;
    const conGenero = this.catalogoDetalle.crearDtoConsulta();
    this.addConsultaCatalogos('GENERO', conGenero, this.personaNaturalComponent.lgenero, super.llenaListaCatalogo, 'pk.cdetalle');

    this.catalogoDetalle.mfiltros.pk_ccatalogo = 212;
    const conNivelEstudios = this.catalogoDetalle.crearDtoConsulta();
    this.addConsultaCatalogos('NIVELSTUDIOS', conNivelEstudios, this.personaNaturalComponent.lnivelestudios, super.llenaListaCatalogo, 'pk.cdetalle');

    this.catalogoDetalle.mfiltros.pk_ccatalogo = 216;
    const conProfesion = this.catalogoDetalle.crearDtoConsulta();
    this.addConsultaCatalogos('PROFESION', conProfesion, this.personaNaturalComponent.lprofesion, super.llenaListaCatalogo, 'pk.cdetalle');

    this.catalogoDetalle.mfiltros.pk_ccatalogo = 11;
    const conCargo = this.catalogoDetalle.crearDtoConsulta();
    this.addConsultaCatalogos('CARGO', conCargo, this.personaTrabajoComponent.lcargo, super.llenaListaCatalogo, 'pk.cdetalle');

    this.catalogoDetalle.mfiltros.pk_ccatalogo = 12;
    const conTipContrato = this.catalogoDetalle.crearDtoConsulta();
    this.addConsultaCatalogos('TIPCONTRATO', conTipContrato, this.personaTrabajoComponent.ltipocontrato, super.llenaListaCatalogo, 'pk.cdetalle');

    const mfiltrosEtnia: any = { 'pk_ccatalogo': 60 };
    const consultaEtnia = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', mfiltrosEtnia, {});
    consultaEtnia.cantidad = 50;
    this.addConsultaCatalogos('ETNIA', consultaEtnia, this.personaNaturalComponent.letnia, super.llenaListaCatalogo, 'pk.cdetalle');

    const consultaTipoTrabajo = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 61 }, {});
    consultaTipoTrabajo.cantidad = 100;
    this.addConsultaCatalogos('TIPOTRABAJO', consultaTipoTrabajo, this.personaTrabajoComponent.ltipotrabajo, super.llenaListaCatalogo, 'pk.cdetalle');

    const consultaTipoSectorTrabajo = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 62 }, {});
    consultaTipoSectorTrabajo.cantidad = 100;
    this.addConsultaCatalogos('TIPOSECTORTRABAJO', consultaTipoSectorTrabajo, this.personaTrabajoComponent.ltiposectortrabajo, super.llenaListaCatalogo, 'pk.cdetalle');

    const consultaTipoOcupacionTrabajo = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 63 }, {});
    consultaTipoOcupacionTrabajo.cantidad = 100;
    this.addConsultaCatalogos('TIPOOCUPACIONTRABAJO', consultaTipoOcupacionTrabajo, this.personaTrabajoComponent.ltipoocupacion, super.llenaListaCatalogo, 'pk.cdetalle');

    this.ejecutarConsultaCatalogos();
  }

}
