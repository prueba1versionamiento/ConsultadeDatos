import { Component, OnInit, AfterViewInit, ViewChild, Input, Output, EventEmitter, SimpleChanges, OnChanges } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { CatalogoDetalleComponent } from '../../../generales/catalogos/componentes/_catalogoDetalle.component';

import { PersonaNaturalComponent } from '../submodulos/infgeneral/componentes/_personaNatural.component';
import { PersonaDetalleComponent } from '../submodulos/infgeneral/componentes/_personaDetalle.component';
import { InformacionGeneralComponent } from '../submodulos/infgeneral/componentes/_informacionGeneral.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';

@Component({
  selector: 'app-creacion-tercera-persona',
  templateUrl: 'creacionTerceraPersona.html',
  standalone: false
})
export class CreacionTerceraPersonaComponent extends BaseComponent implements OnInit, AfterViewInit, OnChanges {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(PersonaNaturalComponent, { static: true })
  personaNaturalComponent: PersonaNaturalComponent;

  @ViewChild(PersonaDetalleComponent, { static: true })
  personaDetalleComponent: PersonaDetalleComponent;

  @ViewChild(InformacionGeneralComponent, { static: false })
  informacionGeneralComponent: InformacionGeneralComponent;

  @Input() identificacion: string;
  @Input() tipoIdentificacion: string;
  @Input() esactualizacion: boolean;

  @Output() emitirDataPersona = new EventEmitter<any>();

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

  ngOnChanges(changes: SimpleChanges) {
    if (changes['esactualizacion'] && this.esactualizacion && this.identificacion) {
      this.consultarPersonaPorIdentificacion();
    }
  }

  consultarPersonaPorIdentificacion() {
    this.fijarFiltrosConsulta();
    const mfiltrosPersona = { identificacion: this.identificacion };
    const consulta = super.crearConsulta('TperPersonaDetalle', 'N', 't.pk.cpersona', null, null, mfiltrosPersona);
    consulta.addSubquery('TperNatural', 'apellidopaterno', 'apellidopaterno', 'i.pk.cpersona=t.pk.cpersona');
    consulta.addSubquery('TperNatural', 'apellidomaterno', 'apellidomaterno', 'i.pk.cpersona=t.pk.cpersona');
    consulta.addSubquery('TperNatural', 'primernombre', 'primernombre', 'i.pk.cpersona=t.pk.cpersona');
    consulta.addSubquery('TperNatural', 'segundonombre', 'segundonombre', 'i.pk.cpersona=t.pk.cpersona');
    this.addConsultaPorAlias("TERCERAPERSONA", consulta);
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

  }

  private fijarFiltrosConsulta() {
    this.personaNaturalComponent.fijarFiltrosConsulta();
    this.personaDetalleComponent.fijarFiltrosConsulta();
  }

  validaFiltrosConsulta(): boolean {
    return this.personaNaturalComponent.validaFiltrosRequeridos() && this.personaDetalleComponent.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    this.personaNaturalComponent.postQuery(resp);
    this.personaDetalleComponent.postQuery(resp);
    this.informacionGeneralComponent.cargacomponente = true;

    if (resp.TERCERAPERSONA != undefined && resp.TERCERAPERSONA) {
      this.informacionGeneralComponent.esactualizacion = this.esactualizacion;
      this.mcampos.cpersona = resp.TERCERAPERSONA.pk.cpersona;
    }
  }

  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento

    if (this.esactualizacion) {
      this.rqMantenimiento.cpersona = this.mcampos.cpersona;
      this.rqMantenimiento.cmodulo = 3;
      this.rqMantenimiento.ctransaccion = 56;
      this.rqMantenimiento.cactividad = this.personaDetalleComponent.registro.cactividad;
      this.rqMantenimiento.tipoactividad = this.personaDetalleComponent.registro.tipoactividad;
      super.grabar();
      return;
    }

    let trimIdentificacion = this.personaDetalleComponent.registro.identificacion.replace(/\s/g, "");
    if (trimIdentificacion.length < 5) {
      return this.mostrarMensajeError("LONGITUD DE CAMPO IDENTIFICACIÓN NO PUEDE SER MENOR A 5 CARACTERES");
    }

    if (this.personaDetalleComponent.registro.email !== undefined && this.personaDetalleComponent.registro.email !== null) {
      this.personaDetalleComponent.registro.email = String(this.personaDetalleComponent.registro.email).replaceAll(" ", "");
    }

    super.addMantenimientoPorAlias(this.personaNaturalComponent.alias, this.personaNaturalComponent.getMantenimiento(1));
    super.addMantenimientoPorAlias(this.personaDetalleComponent.alias, this.personaDetalleComponent.getMantenimiento(2));

    this.rqMantenimiento.cmodulo = 3;
    this.rqMantenimiento.ctransaccion = 55;
    super.grabar();
  }

  public crearDtoMantenimiento() {
    // No existe para el padre
  }

  validaGrabar() {
    return this.personaNaturalComponent.validaGrabar() && this.personaDetalleComponent.validaGrabar();
  }

  public postCommit(resp: any) {
    if (resp.cod == 'OK') {
      this.personaNaturalComponent.postCommitEntityBean(resp, this.getDtoMantenimiento(this.personaNaturalComponent.alias));
      this.personaDetalleComponent.postCommitEntityBean(resp, this.getDtoMantenimiento(this.personaDetalleComponent.alias));
      const data = {
        identificacion: this.personaDetalleComponent.registro.identificacion.trim(),
        tipoIdentificacion: this.personaDetalleComponent.registro.tipoidentificacdetalle,
        nombre: this.personaNaturalComponent?.registro?.apellidopaterno + ' ' + (this.personaNaturalComponent?.registro?.apellidomaterno ?? '') + ' ' + this.personaNaturalComponent?.registro?.primernombre + ' ' + (this.personaNaturalComponent?.registro?.segundonombre ?? '')
      };
      this.emitirDataPersona.emit(data);
    }
  }

  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();

    this.catalogoDetalle = new CatalogoDetalleComponent(this.router, this.appService);

    this.catalogoDetalle.mfiltros.pk_ccatalogo = 7;
    this.catalogoDetalle.mfiltrosesp.pk_cdetalle = 'not in(\'R\')';
    const conTipIdentificaicon = this.catalogoDetalle.crearDtoConsulta();
    this.addConsultaCatalogos('TIPOIDENT', conTipIdentificaicon, this.personaDetalleComponent.ltipoidentificacion, super.llenaListaCatalogo, 'pk.cdetalle');
    this.catalogoDetalle.mfiltrosesp.pk_cdetalle = null;

    this.catalogoDetalle.mfiltros.pk_ccatalogo = 15;
    const conTipActividad = this.catalogoDetalle.crearDtoConsulta();
    this.addConsultaCatalogos('TIPACTIV', conTipActividad, this.personaDetalleComponent.ltipoactividad, super.llenaListaCatalogo, 'pk.cdetalle');

    this.ejecutarConsultaCatalogos();
  }
}
