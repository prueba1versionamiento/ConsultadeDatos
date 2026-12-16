import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { LovSolicitudesComponent } from '../../../../cartera/lov/solicitudes/componentes/lov.solicitudes.component';

@Component({
  selector: 'app-gastos-liquidacion-solicitud',
  templateUrl: 'gastosLiquidacionSolicitud.html',
  standalone: false
})
export class GastosLiquidacionSolicitudComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersona: LovPersonasComponent;

  @ViewChild(LovSolicitudesComponent, { static: false })
  private lovSolicitudes: LovSolicitudesComponent;

  totalN = 0;
  totalOriginal: number;

  private csolicitud = 0;
  private selecciona = false;

  selectedRegistros: any[] = [];

  constructor(router: Router, appService: AppService) {// ya estan definidos los alias
    super(router, appService, 'TcarSolicitudGastosLiquida', 'SOLICITUDGASTOLIQUIDA', false, true); // true cuendo es pk compuesto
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
    this.mfiltros.pk_csolicitud = this.csolicitud;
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
  /**Muestra lov de Solicitudes */
  mostrarLovSolicitud(): void {
    if (this.estaVacio(this.mcampos.cpersona)) {
      this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
      return;
    }
    this.lovSolicitudes.mfiltros.cestatussolicitud = 'ING';
    if (this.tran === '100') {
      // completar estatus solicitud por transaccion.
    }
    this.lovSolicitudes.mfiltros.cpersona = this.mcampos.cpersona;
    this.lovSolicitudes.consultar();
    this.lovSolicitudes.showDialog();
  }

  /**Retorno de lov de usuarios. */
  fijarLovPersonaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.cpersona = reg.registro.cpersona;
      this.mcampos.nombre = reg.registro.nombre;
    }
  }
  /**Retorno de lov de solicitudes. */
  fijarLovSolicitudSelec(reg: any): void {
    this.limpiarMensajes();
    this.mcampos.csolicitud = reg.registro.csolicitud;
    this.csolicitud = reg.registro.csolicitud;
    this.consultar();
  }
}
