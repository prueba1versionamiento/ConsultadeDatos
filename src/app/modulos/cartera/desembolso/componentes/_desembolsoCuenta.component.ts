import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovOperacionVistaComponent } from '../../../vista/lov/operacion/componentes/lov.operacionVista.component';
import { LovCuentasContablesComponent } from '../../../contabilidad/lov/cuentascontables/componentes/lov.cuentasContables.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-desembolso-cuenta',
  templateUrl: '_desembolsoCuenta.html',
  standalone: true,
  imports: [SharedModule, LovOperacionVistaComponent, LovCuentasContablesComponent],
})
export class DesembolsoCuentaComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild(LovOperacionVistaComponent, { static: false })
  private lovOperacionVista: LovOperacionVistaComponent;

  @ViewChild(LovCuentasContablesComponent, { static: false })
  private lovCuentas: LovCuentasContablesComponent;

  public cuentas = 0;
  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcarOperacionDesembolsoCuenta', 'CUENTAS', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.pk.coperacion = this.mfiltrosigual.pk_coperacion;
    this.registro.tipo = 'V';
  }

  actualizar() {
    super.actualizar();
    this.sumar();
  }

  eliminar() {
    super.eliminar();
    this.sumar();
  }

  cancelar() {
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {
    super.consultar();
  }

  public crearDtoConsulta(coperacion: any): Consulta {
    this.fijarFiltrosConsulta(coperacion);
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.cantidad = 20;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta(coperacion: any) {
    this.mfiltrosigual.pk_coperacion = coperacion;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /** Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    this.sumar();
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

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }


  /** Muestra lov de operaciones a la vista para creditos a cuenta. */
  mostrarLovOperacionVista(): void {
    if (this.mcampos.cpersona === undefined) {
      this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
      return;
    }
    this.lovOperacionVista.mfiltros.cestatus = 'ACT';
    this.lovOperacionVista.mfiltros.cpersona = this.mcampos.cpersona;
    this.lovOperacionVista.rqConsulta.permitedebitoscreditos = '1';
    this.lovOperacionVista.consultar();
    this.lovOperacionVista.showDialog();
  }

  /** Retorno de lov de operacion de vista. */
  fijarLovOperacionVistaSelec(reg: any): void {
    this.registro.ccuenta = null;
    this.registro.coperacionvista = reg.registro.coperacion;
  }

  /** Muestra lov de operaciones a la vista para creditos a cuenta. */
  mostrarLovCuentaContable(): void {
    this.lovCuentas.mfiltros.movimiento = true;
    this.lovCuentas.showDialog(); // con true solo muestra cuentas de movimiento.
  }

  /** Retorno de lov de operacion de vista. */
  fijarLovCuentaContableSelec(reg: any): void {
    this.registro.coperacionvista = null;
    this.registro.ccuenta = reg.registro.pk.ccuenta;
  }

  sumar() {
    this.cuentas = 0;
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const reg = this.lregistros[i];
        if (reg.valor !== undefined && reg.valor !== null) {
          this.cuentas = this.cuentas + reg.valor;
        }
      }
    }
  }
}
