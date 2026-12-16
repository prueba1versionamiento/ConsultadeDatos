import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { LovOperPlazoComponent } from '@cima/modulos/plazo/lov/oper/componentes/lov.operPlazo.component';
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-bajacxp',
  templateUrl: 'bajacxp.html',
  standalone: true,
  imports: [SharedModule, LovOperPlazoComponent, LovOperVistaComponent]
})
export class BajaCxpComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('personarel', { static: false })
  private lovPersonarel: LovPersonasComponent;

  @ViewChild(LovOperPlazoComponent, { static: false })
  private lovOperacion: LovOperPlazoComponent;

  @ViewChild(LovOperVistaComponent, { static: false })
  private lovOperacionVista: LovOperVistaComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TplaOperacionPago', 'TPLAOPERACIONPAGO', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    if (this.estaVacio(this.mcampos.coperacion)) {
      this.mostrarMensajeError('OPERACIÓN REQUERIDA');
      return;
    }
    super.crearNuevo();
    this.registro.pk.coperacion = this.mcampos.coperacion;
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
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.coperacion', this.mfiltros, this.mfiltrosesp);
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
    this.mfiltros.pk_coperacion = this.mcampos.coperacion;
    this.mfiltrosesp.fpago = 'is null';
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
    if (this.estaVacio(this.mcampos.coperacion)) {
      this.mostrarMensajeError('NÚMERO DE CUENTA (OPERACIÓN) REQUERIDA');
      return;
    }
    if (this.estaVacio(this.rqMantenimiento.coperacionvista)) {
      this.mostrarMensajeError('NÚMERO DE CUENTA (OPERACIÓN) DE CRÉDITO REQUERIDA');
      return;
    }
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    this.rqMantenimiento.coperacion = this.mcampos.coperacion; // operacion de plazo fijo.
    this.rqMantenimiento['lpagos'] = this.obtenerPagos();
    super.grabar();
  }

  /**Entrega la lista de registros a pagar. */
  private obtenerPagos() {
    const lpagos = [];
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const item = this.lregistros[i];
        if (!this.estaVacio(item.mdatos.seleccionado) && item.mdatos.seleccionado) {
          lpagos.push(item); // va el registro completo de TplaOperacionPago
        }
      }
    }
    return lpagos;
  }
  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  /**
   * La consulta se ejecuta en lov de operaciones vista.
   */
  public manejarDatosLovOperacionPlazo(resp: any) {
    if (resp.cod !== 'OK') {
      return;
    }
    this.mcampos.coperacion = resp.OPERACION[0].coperacion;
    this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
    this.consultar();
  }

  /**Muestra lov de operaciones de cartera. */
  mostrarLovOperacionPlazo(): void {
    this.lovOperacion.mfiltrosigual.cestatus = 'CAN';
    this.lovOperacion.mfiltrosesp.pk = 'in(select p.pk.coperacion from TplaOperacionPago p where p.pk.coperacion = t.pk and p.fpago is null and p.valor>0)';
    this.lovOperacion.showDialogPersona();
    this.consultar();
    this.lovOperacionVista.mfiltrosesp.cestatus = 'in (\'ACT\', \'INA\') ';
    this.lovOperacionVista.mfiltros.cpersona = this.mcampos.cpersona;
    this.lovOperacionVista.consultar();
    this.lovOperacionVista.showDialog();
  }

  /**Retorno de lov de operacion. */
  fijarLovOperacionPlazoSelec(reg: any): void {
    this.limpiarMensajes();
    this.mcampos.coperacion = reg.registro.coperacion;
    this.mcampos.cmoneda = reg.registro.cmoneda;
    this.consultar();
    this.lovOperacionVista.mfiltrosesp.cestatus = 'in (\'ACT\', \'INA\') ';
    this.lovOperacionVista.mfiltros.cpersona = this.mcampos.cpersona;
    this.lovOperacionVista.consultar();
    this.lovOperacionVista.showDialog();
  }

  /**
   * La consulta se ejecuta en lov de operaciones vista.
   */
  public manejarDatosLovOperacionVista(resp: any) {
    if (resp.cod !== 'OK') {
      return;
    }
    this.mcampos.coperacionvista = resp.OPERACION.coperacionvista;
    this.mcampos.cmonedavista = resp.OPERACION.cmoneda;
    this.rqMantenimiento.coperacionvista = this.mcampos.coperacionvista;
  }

  /**Muestra lov de operaciones a la vista. */
  mostrarLovOperacionVista(): void {
    if (this.mcampos.cpersona === undefined) {
      this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
      return;
    }
    this.lovOperacionVista.mfiltrosesp.cestatus = 'in (\'ACT\', \'INA\') ';
    this.lovOperacionVista.mfiltros.cpersona = this.mcampos.cpersona;
    this.lovOperacionVista.showDialog();
  }

  /**Retorno de lov de operacion de vista. */
  fijarLovOperacionVistaSelec(reg: any): void {
    this.mcampos.coperacionvista = reg.registro.coperacion;
    if (this.estaVacio(this.lovOperacionVista.mcampos.identificacion)) {
      this.lovOperacionVista.mcampos.identificacion = this.lovOperacion.mcampos.identificacion;
      this.lovOperacionVista.mcampos.npersona = this.lovOperacion.mcampos.npersona;
      this.lovOperacionVista.mcampos.cpersona = this.lovOperacion.mcampos.cpersona;
    }
    this.mcampos.cmonedavista = reg.registro.cmoneda;
    this.rqMantenimiento.coperacionvista = reg.registro.coperacion;
  }

}
