import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../../personas/lov/personas/componentes/lov.personas.component';
import { ConsolidadoComponent } from '../submodulos/consolidado/componentes/_consolidado.component';
import { ServiciosComponent } from '../submodulos/servicios/componentes/_servicios.component';
import { FotoFirmaComponent } from '../submodulos/infgeneral/componentes/_fotoFirma.component';
import { PersonaNaturalComponent } from '../submodulos/infgeneral/componentes/_personaNatural.component';
import { PersonaDetalleComponent } from '../submodulos/infgeneral/componentes/_personaDetalle.component';
import { InformacionGeneralComponent } from '../submodulos/infgeneral/componentes/_informacionGeneral.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-pos-cons',
  templateUrl: 'posicionCons.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent, InformacionGeneralComponent, ConsolidadoComponent, ServiciosComponent, FotoFirmaComponent, PersonaNaturalComponent, PersonaDetalleComponent],
})
export class PosicionConsComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(PersonaNaturalComponent, { static: true })
  personaNaturalComponent: PersonaNaturalComponent;

  @ViewChild(PersonaDetalleComponent, { static: true })
  personaDetalleComponent: PersonaDetalleComponent;

  @ViewChild(InformacionGeneralComponent, { static: true })
  informacionGeneralComponent: InformacionGeneralComponent;

  @ViewChild(ConsolidadoComponent, { static: true })
  consolidadoComponent: ConsolidadoComponent;

  @ViewChild(FotoFirmaComponent, { static: true })
  fotoFirmaComponent: FotoFirmaComponent;

  @ViewChild(ServiciosComponent, { static: true })
  serviciosComponent: ServiciosComponent

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'POSCONSOLIDADA', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);
    this.consultarCatalogos();
  }

  ngAfterViewInit() {
    this.informacionGeneralComponent.formeditable = false;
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
    this.crearDtoConsulta();
    super.consultar();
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
    this.consolidadoComponent.consultar();
    this.fotoFirmaComponent.consultar();
    this.serviciosComponent.consultar();
  }

  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    //
  }

  public crearDtoMantenimiento() {
    // No existe para el padre
  }

  validaGrabar() {
    return this.personaNaturalComponent.validaGrabar() && this.personaDetalleComponent.validaGrabar();
  }

  public postCommit(resp: any) {
    //
  }


  /**Muestra lov de personas */
  mostrarLovPersonas(): void {
    this.lovPersonas.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovPersonasSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.cpersona = reg.registro.cpersona;
      this.mcampos.npersona = reg.registro.nombre;
      this.personaNaturalComponent.mfiltros.pk_cpersona = reg.registro.cpersona;
      this.personaDetalleComponent.mfiltros.pk_cpersona = reg.registro.cpersona;
      this.consolidadoComponent.mcampos.cpersona = reg.registro.cpersona;
      this.fotoFirmaComponent.mfiltros.pk_cpersona = reg.registro.cpersona;
      this.serviciosComponent.mcampos.identificacion = reg.registro.identificacion;
      this.serviciosComponent.mcampos.cpersona = reg.registro.cpersona;
      this.serviciosComponent.lservicios = [];
      this.serviciosComponent.objHuellas = {};
      this.consultar();
    }
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const mfiltrosProf: any = { 'pk_ccatalogo': 216 };
    const consultaProf = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', mfiltrosProf, {});
    consultaProf.cantidad = 50;
    this.addConsultaCatalogos('PROFESION', consultaProf, this.personaNaturalComponent.lprofesion, super.llenaListaCatalogo, 'pk.cdetalle');


    const mfiltrosEtnia: any = { 'pk_ccatalogo': 60 };
    const consultaEtnia = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', mfiltrosEtnia, {});
    consultaEtnia.cantidad = 50;
    this.addConsultaCatalogos('ETNIA', consultaEtnia, this.personaNaturalComponent.letnia, super.llenaListaCatalogo, 'pk.cdetalle');

    this.ejecutarConsultaCatalogos();
  }



}
