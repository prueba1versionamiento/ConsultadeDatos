import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../../../../../personas/lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { OperacionGarComponent } from '@cima/modulos/garantias/originacion/ingresogar/tabs/datosgenerales/componentes/_operacionGar.component';

@Component({
  selector: 'app-avaluo-gar',
  templateUrl: '_avaluo.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent]
})
export class AvaluoComponent extends BaseComponent implements OnInit, AfterViewInit {
  @Input()
  operaciongar: OperacionGarComponent;

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TgarOperacionAvaluo', 'AVALUOGAR', true, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.mcampos.avaluo = {};
    this.mcampos.camposfecha.finspeccion = null;
    this.mcampos.camposfecha.fentregaavaluo = null;
    this.mcampos.camposfecha.fvencimientoavaluo = null;
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.optlock = 0;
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
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', '', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'navaluador', 'i.pk.cpersona = t.cpersonaavaluador and i.pk.ccompania = t.ccompania ');
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
  }

  habilitarEdicion() {
    if (this.estaVacio(this.mcampos.cpersona)) {
      this.mostrarMensajeError('PERSONA REQUERIDA');
      return false;
    }
    if (!this.validaFiltrosRequeridos()) {
      return false;
    }
    return super.habilitarEdicion();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
    super.grabar();
  }

  getCampos() {
    this.crearDtoMantenimiento();
    let reg: any = {};
    reg.valoravaluo = this.registro.valoravaluo;
    reg.fentregaavaluo = super.fechaToInteger(this.registro.mdatos.fentregaavaluo);
    reg.fvencimientoavaluo = super.fechaToInteger(this.registro.mdatos.fvencimientoavaluo);
    reg.finspeccion = super.fechaToInteger(this.registro.mdatos.finspeccion);
    reg.ctipogarantia = this.registro.ctipogarantia;
    reg.valorcomercial = this.registro.valorcomercial;
    reg.valorrealizacion = this.registro.valorrealizacion;
    reg.valorcatastral = this.registro.valorcatastral;
    reg.valoravaluoterreno = this.registro.valoravaluoterreno;
    reg.valoravaluoconstruccion = this.registro.valoravaluoconstruccion;
    // reg.valorm2construccion = this.registro.valorm2construccion;
    reg.aniosconstruccion = this.registro.aniosconstruccion;
    reg.cpersonaavaluador = this.registro.cpersonaavaluador;
    reg.detalleavaluo = this.registro.detalleavaluo;
    reg.metrosdeterreno = this.registro.metrosdeterreno;
    reg.metrosdecontruccion = this.registro.metrosdecontruccion;
    reg.valorm2vivienda = this.registro.valorm2vivienda;

    return reg;
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  /**Muestra lov de personas */
  mostrarLovPersona(): void {
    this.lovPersonas.showDialog();
  }


  /**Retorno de lov de personas. */
  fijarLovPersonaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cpersonaavaluador = reg.registro.cpersona;
      this.registro.ccompania = reg.registro.ccompania;
      this.registro.mdatos.navaluador = reg.registro.nombre;
    }
  }

  calculoValorM2Vivienda() {
    if (this.estaVacio(this.registro.valoravaluoterreno) || this.estaVacio(this.registro.valoravaluoconstruccion) || this.estaVacio(this.registro.metrosdeterreno) || this.estaVacio(this.registro.metrosdecontruccion)) {
      this.registro.valorm2vivienda = 0;
      return;
    }
    this.registro.valorm2vivienda = (this.registro.valoravaluoterreno + this.registro.valoravaluoconstruccion) / (this.registro.metrosdeterreno + this.registro.metrosdecontruccion);
  }

  evaluarTipoGarantia() {
    let fogeps = 'A16';
    let fidecomiso = 'A15'
    if (this.operaciongar) {
      return this.operaciongar.registro.ctipogarantia === fogeps || this.operaciongar.registro.ctipogarantia === fidecomiso;
    }
    return false;
  }

}
