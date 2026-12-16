import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../../personas/lov/personas/componentes/lov.personas.component';
import { LovCausalesVinculacionComponent } from '../../../personas/lov/causalesvinculacion/componentes/lov.causalesVinculacion.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-vin-legales',
  templateUrl: 'vinculacionesLegales.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent, LovCausalesVinculacionComponent]
})
export class VinculacionesLegalesComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;

  @ViewChild(LovCausalesVinculacionComponent, { static: false })
  private lovCausalesVinculacion: LovCausalesVinculacionComponent;

  private graba: boolean = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TperVinculacionesLegales', 'VINLEGALES', true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.mcampos.camposfecha.fvinculacion = null;
    this.mcampos.camposfecha.fsalida = null;
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.optlock = 0;
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    if (this.mfiltros.pk_cpersona !== undefined) {
      this.registro.pk.cpersona = this.mfiltros.pk_cpersona;
    }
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
    const consulta = super.crearConsulta(this.entityBean, 'N', '', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TperTipoCausalVinculacion', 'nombre', 'ntipocausal', 'i.pk = t.ctipocausal');
    consulta.addSubquery('TperCausalVinculacion', 'nombre', 'ncausal', 'i.pk.ctipocausal = t.ctipocausal and i.pk.ccausalvinculacion = t.ccausalvinculacion');
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
    this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
  }

  validaFiltrosConsulta(): boolean {
    if (this.estaVacio(this.mcampos.cpersona)) {
      this.mostrarMensajeError('SELECCIONE UNA PERSONA');
      return false;
    }
    return super.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    if (resp.cod != 'OK') {
      return;
    }
    this.validarEstado(resp.VINLEGALES);
  }
  // Fin CONSULTA *********************

  validarEstado(reg) {
    if (this.estaVacio(reg.fsalida)) {
      this.registro.activo = true;
    } else {
      this.registro.activo = (reg.activo == null) ? false : reg.activo;
    }
  }

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    this.rqMantenimiento.cpersona = this.mcampos.cpersona;
    this.rqMantenimiento.forigvinculacion = (this.estaVacio(this.lregistrosOriginales)) ? null : this.lregistrosOriginales[0].fvinculacion;
    this.rqMantenimiento.forigsalida = (this.estaVacio(this.lregistrosOriginales)) ? null : this.lregistrosOriginales[0].fsalida;
    // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
    this.validarFechas();
    if (this.graba == true) {
      super.grabar();
    }
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
    if (resp.cod == 'OK') {
      //this.mostrarMensajeSuccess("TRANSACCIÓN REALIZADA CORRECTAMENTE");
      //this.consultar();
    }
  }

  /**Muestra lov de personas */
  mostrarLovPersona(): void {
    this.lovPersonas.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovPersonaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.cpersona = reg.registro.cpersona;
      this.mfiltros.pk_cpersona = reg.registro.cpersona;
      this.mcampos.npersona = reg.registro.nombre;
      this.consultar();
    }
  }

  /**Muestra lov de causales de vinculacion */
  mostrarLovCausalVinculacion(): void {
    this.lovCausalesVinculacion.showDialog();
  }

  /**Retorno de lov de causales de vinculacion. */
  fijarLovCausalVinculacionSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.ctipocausal = reg.registro.pk.ctipocausal;
      this.registro.ccausalvinculacion = reg.registro.pk.ccausalvinculacion;
      this.registro.mdatos.ntipocausal = reg.registro.mdatos.ntipocausal;
      this.registro.mdatos.ncausal = reg.registro.nombre;
    }
  }

  validarFechas() {

    // Verifica si el registro no está activo y si la fecha de salida está vacía.
    if (!this.registro.activo && this.estaVacio(this.registro.mdatos.fsalida)) {
      // Si se cumple la condición, muestra un mensaje de error.
      this.mostrarMensajeError("INGRESE FECHA DE SALIDA");
      // Establece la variable 'graba' en false.
      this.graba = false;
      // Sale de la función o método actual.
      return;
    }

    // Verifica si el registro está activo y si la fecha de salida NO está vacía.
    if (this.registro.activo && !this.estaVacio(this.registro.mdatos.fsalida)) {
      // Si se cumple la condición, muestra un mensaje de error diferente.
      this.mostrarMensajeError("DEBE DESEMARCAR EL CAMPO ACTIVO.");
      // Establece la variable 'graba' en false.
      this.graba = false;
      // Sale de la función o método actual.
      return;
    }

    const [reg] = this.lregistrosOriginales.filter(o => { return this.registro.pk.cpersona == o.pk.cpersona });

    if (this.estaVacio(reg)) {
      this.graba = true;
      return
    }

    const fvinculacion = this.fechaToInteger(this.registro.mdatos.fvinculacion);
    if (fvinculacion < reg.fvinculacion) {
      this.mostrarMensajeError("LA FECHA DE VINCULACIÓN INGRESADA NO PUEDE SER MENOR A LA FECHA ACTUAL DE VINCULACIÓN");
      this.graba = false;
      return;
    }

    if (this.estaVacio(this.registro.mdatos.fsalida)) {
      this.graba = true;
      return;
    }

    const fsalida = this.fechaToInteger(this.registro.mdatos.fsalida);

    const [regSalida] = this.lregistrosOriginales.filter(o => {
      return o.fsalida <= fsalida && o.fvinculacion >= fsalida
    });

    if (!this.estaVacio(regSalida)) {
      this.mostrarMensajeError("LA FECHA DE SALIDA ANTERIOR ES MAYOR O IGUAL A LA FECHA DE LA NUEVA VINCULACIÓN");
      this.graba = false;
    } else {
      this.graba = true;
    }
  }
}
