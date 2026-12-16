import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { LovOperacionCarteraComponent } from '../../../../cartera/lov/operacion/componentes/lov.operacionCartera.component';

@Component({
  selector: 'app-gastos-liquidacion-operacion',
  templateUrl: 'gastosLiquidacionOperacion.html',
  standalone: false
})
export class GastosLiquidacionOperacionComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersona: LovPersonasComponent;

  @ViewChild(LovOperacionCarteraComponent, { static: false })
  private lovOperacion: LovOperacionCarteraComponent;

  totalN = 0;
  totalOriginal: number;

  private coperacion = 0;
  private selecciona = false;

  selectedRegistros: any[] = [];

  constructor(router: Router, appService: AppService) {// ya estan definidos los alias
    super(router, appService, 'TcarOperacionGastosLiquida', 'OPERACIONGASTOLIQUIDA', false, true); // true cuendo es pk compuesto
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.lregistros.push({ 'pk': { 'csaldo': 1 }, 'monto': 100 });
    this.lregistros.push({ 'pk': { 'csaldo': 2 }, 'monto': 200 });
    this.lregistros.push({ 'pk': { 'csaldo': 3 }, 'monto': 300 }, { 'pk': { 'csaldo': 4 }, 'monto': 400 });
  }

  ngAfterViewInit() {

  }

  crearNuevo() {// primero crea un registro
    super.crearNuevo();
    this.registro.ccompania = this.appService.dtoServicios.mradicacion.ccompania; // esta ligado al usuario
    // this.registro.optlock = 0;
  }

  actualizar() { // Cuando doy confirmar se ejecuta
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
    this.mfiltros.pk_coperacion = this.coperacion;
    this.mfiltros.fpago = 'is null';
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.csaldo', this.mfiltros, this.mfiltrosesp);
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }

  // total() {
  //   this.totalN = 0;
  //   for (const registro of this.lregistros) {
  //     this.totalN += registro.monto;
  //   }
  //   this.totalN = parseFloat(this.totalN.toFixed(2));
  // }
  totalSelect() {
    this.totalN = 0;
    for (const registro of this.selectedRegistros) {
      this.totalN += registro.monto;
    }
    this.totalN = parseFloat(this.totalN.toFixed(2));
  }
  selecciono(event: any) {
    this.selecciona = true;
    // this.totalSelect();
    // this.totalN += event.data.monto;
  }
  /**Muestra lov de usuarios */
  mostrarLovPersona(): void {
    this.lovPersona.showDialog();
  }
  /**Muestra lov de operaciones de cartera. */
  mostrarLovOperacion(): void {
    if (this.mcampos.cpersona === undefined) {
      this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
      return;
    }
    this.lovOperacion.mfiltros.cestatus = 'APR';
    this.lovOperacion.mfiltros.cpersona = this.mcampos.cpersona;
    this.lovOperacion.showDialog();
  }

  /**Retorno de lov de usuarios. */
  fijarLovPersonaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.cpersona = reg.registro.cpersona;
      this.mcampos.nombre = reg.registro.nombre;
    }
  }
  /**Retorno de lov de operacion de cartera. */
  fijarLovOperacionSelec(reg: any): void {
    this.mcampos.coperacion = reg.registro.pk;
    this.coperacion = reg.registro.pk;
  }
}
