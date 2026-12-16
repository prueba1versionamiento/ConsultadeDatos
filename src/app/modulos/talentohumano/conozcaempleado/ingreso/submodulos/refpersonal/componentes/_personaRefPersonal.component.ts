import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { LovPersonasComponent } from '../../../../../../../modulos/personas/lov/personas/componentes/lov.personas.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-persona-ref-personal',
  templateUrl: '_personaRefPersonal.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent],
})
export class PersonaRefPersonalComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;

  public ltipovinculacion: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TthuReferenciaPersonales', 'REFERENCIAPERSONAL', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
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
  }

  public crearDtoConsulta(): Consulta {

    if (this.tran === 62) {
      this.entityBean = 'TperReferenciaPersonales';
    }

    this.fijarFiltrosConsulta();

    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.secuencia', this.mfiltros, this.mfiltrosesp);
    consulta.cantidad = 100;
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
    if (resp.cod !== 'OK') {
      return;
    }
    if (resp.TTHUPERSONADETALLE === undefined) {
      return;
    }
    this.registro.celular = resp.TTHUPERSONADETALLE[0].celular
    this.registro.email = resp.TTHUPERSONADETALLE[0].email
    if (resp.TTHUPERSONADETALLE.length === 0) {
      return;
    }
    if (resp.TTHUDIRECCION.length === 0) {
      return;
    }
    this.registro.direccion = resp.TTHUDIRECCION[0].direccion;
    this.registro.telefonofijo = resp.TTHUDIRECCION[0].telefonofijo
    this.registro.extension = resp.TTHUDIRECCION[0].extencion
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

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  /**Muestra lov de personas */
  mostrarLovPersonas(): void {
    this.lovPersonas.mfiltros.tipodepersona = 'N';
    this.lovPersonas.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovPersonasSelec(reg: any): void {
    console.log(reg.registro);
    if (reg.registro !== undefined) {
      this.registro.identificacion = reg.registro.identificacion;
      this.registro.nombre = reg.registro.nombre;
      this.consultarPersonaReferencia(reg.registro.cpersona);
    }
  }

  consultarPersonaReferencia(cpersonaReferencia) {
    console.log("realiznado consulta")
    super.encerarConsulta();

    const mfiltroPersonaDetalle = {};
    mfiltroPersonaDetalle['cpersona'] = cpersonaReferencia;
    const consultaPersonaDetalle = super.crearConsulta('TthuPersonaDetalle', 'Y', 't.cpersona', mfiltroPersonaDetalle, null);
    this.addConsultaPorAlias('TTHUPERSONADETALLE', consultaPersonaDetalle);

    const mfiltroPersonaDireccion = {};
    mfiltroPersonaDireccion['cpersona'] = cpersonaReferencia;
    mfiltroPersonaDireccion['tipodireccionccatalogo'] = 9;
    mfiltroPersonaDireccion['tipodireccioncdetalle'] = 1;
    const consultaPersonaDireccion = super.crearConsulta('TthuDireccion', 'Y', 't.cpersona', mfiltroPersonaDireccion, null);
    this.addConsultaPorAlias('TTHUDIRECCION', consultaPersonaDireccion);

    super.consultar();
    console.log("Fin de consulta ")
  }

}
