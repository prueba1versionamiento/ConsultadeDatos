import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovOperCarteraComponent } from '@cima/modulos/cartera/lov/oper/componentes/lov.operCartera.component';
import { LovCuentasContablesComponent } from '@cima/modulos/contabilidad/lov/cuentascontables/componentes/lov.cuentasContables.component';
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-pago-gasto-liq-operacion',
  templateUrl: 'pagoGastosLiqOperacion.html',
  standalone: true,
  imports: [SharedModule, LovOperCarteraComponent, LovOperVistaComponent, LovCuentasContablesComponent],
})
export class PagoGastosLiqOperacionComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovOperCarteraComponent, { static: false })
  private lovOperacion: LovOperCarteraComponent;

  @ViewChild(LovCuentasContablesComponent, { static: false })
  private lovCtaContable: LovCuentasContablesComponent;

  @ViewChild(LovOperVistaComponent, { static: false })
  private lovOperacionVista: LovOperVistaComponent;

  consultaRubros = true;

  operacionDatos: any = null;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcarOperacionGastosLiquida', 'OPERACIONGASTOLIQUIDA', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);
    this.mcampos.monto = 0;
    this.mcampos.montoasistenciamedica = 0;
    this.mcampos.montofogeps = 0;
  }

  ngAfterViewInit() {
    if (this.tran == 53) {
      this.lovOperacionVista.buscarporcuenta = false;
      this.lovOperacionVista.buscarporlov = false;
    }
  }

  // Inicia CONSULTA *********************

  consultar() {
    this.mfiltrosesp.fpago = 'is null';
    this.mfiltros.permitepago = true;
    const consulta = super.crearConsulta(this.entityBean, 'Y', 'pk', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TmonSaldo', 'nombre', 'nrubro', 'i.pk = t.pk.csaldo ');
    consulta.addFiltroCondicion('pk.coperacion', this.mcampos.coperacion, '=');
    consulta.setCantidad(20);
    this.addConsulta(consulta);

    const ConsultaDatos = super.crearConsulta('TcarOperacionDatos', 'N', 'pk', { 'pk': this.mcampos.coperacion }, null);
    ConsultaDatos.addSubquery('TmonSaldo', 'nombre', 'nrubro', "i.pk = 'SEG-ASI-GAS'");
    ConsultaDatos.addSubquery('TmonSaldo', 'nombre', 'nrubrofogeps', "i.pk = 'GLI-FOG-GAS'");
    this.addConsultaPorAlias('OPERACIONDATOS', ConsultaDatos);

    super.consultar();
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }


  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    if (resp.cod != 'OK') return;

    if (!this.estaVacio(resp['OPERACIONDATOS'])) {
      this.operacionDatos = { ...resp.OPERACIONDATOS };
      if (this.tran == 53 && this.operacionDatos.tieneasistenciamedica && this.operacionDatos.montopagadoasismedica < this.operacionDatos.montoasistenciamedica) {
        this.mcampos.montoasistenciamedica = this.operacionDatos.montoasistenciamedica;
        let reg = { 'mdatos': { 'nrubro': this.operacionDatos.mdatos.nrubro }, 'pk': { 'csaldo': 'SEG-ASI-GAS' }, 'monto': this.mcampos.montoasistenciamedica };
        this.lregistros.push(reg);
      }

      if (this.tran == 53 && this.operacionDatos.tienegarantiafogeps && this.operacionDatos.montopagadofogeps < this.operacionDatos.montofogeps) {
        this.mcampos.montofogeps = this.operacionDatos.montofogeps;
        let reg = { 'mdatos': { 'nrubro': this.operacionDatos.mdatos.nrubrofogeps }, 'pk': { 'csaldo': 'GLI-FOG-GAS' }, 'monto': this.mcampos.montofogeps };
        this.lregistros.push(reg);
      }
    }

  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    if (this.estaVacio(this.mcampos.coperacion)) {
      this.mostrarMensajeError('NÚMERO DE CUENTA (OPERACIÓN) REQUERIDA');
      return;
    }
    if (this.mcampos.monto === 0) {
      this.mostrarMensajeError('GASTO/S A PAGAR NO SELECCIONADOS');
      return;
    }

    if (this.tran === 52 && this.estaVacio(this.rqMantenimiento.ccuenta)) {
      this.mostrarMensajeError('CUENTA CONTABLE REQUERIDA');
      return;
    }

    this.lmantenimiento = []; // Encerar Mantenimiento
    this.rqMantenimiento.coperacion = this.mcampos.coperacion;
    this.rqMantenimiento.mgastosliquida = this.getGastosPagar();
    // this.rqMantenimiento.monto = (this.mcampos.monto - this.mcampos.montoasistenciamedica).toFixed(2);
    this.rqMantenimiento.monto = this.mcampos.monto;

    super.grabar({ multiplecommit: false });
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1, true);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }

  mostrarLovOperacionCartera(): void {
    this.lovOperacion.mfiltros.cestatus = 'APR';
    this.lovOperacion.showDialogPersona();
  }

  public manejarDatosLovOperacionCartera(resp: any) {
    if (resp.cod !== 'OK') {
      return;
    }
    this.mcampos.coperacion = resp.OPERACION[0].coperacion;
    this.mcampos.cpersona = resp.OPERACION[0].cpersona;
    this.consultar();
    if (this.tran == 53) {
      this.lovOperacionVista.mfiltrosesp.cestatus = "in ('ACT', 'INA') ";
      this.lovOperacionVista.mfiltros.cpersona = this.mcampos.cpersona;
      this.lovOperacionVista.mfiltros.cproducto = 1;//para productos ahorros
      this.lovOperacionVista.mfiltrosesp.ctipoproducto = "in ('1', '2') "; //para tipo ahorro vista y ahorro daquimovil
      this.lovOperacionVista.consultar();
      this.lovOperacionVista.showDialog();
    }
  }

  fijarLovOperacionSelec(reg: any): void {
    this.mcampos.coperacion = reg.registro.coperacion;
    this.mcampos.cpersona = reg.registro.mcampos.cpersona
    this.consultar();
    if (this.tran == 53) {
      this.lovOperacionVista.mfiltrosesp.cestatus = "in ('ACT', 'INA') ";
      this.lovOperacionVista.mfiltros.cpersona = this.mcampos.cpersona;
      this.lovOperacionVista.mfiltros.cproducto = 1;//para productos ahorros
      this.lovOperacionVista.mfiltrosesp.ctipoproducto = "in ('1', '2') "; //para tipo ahorro vista y ahorro daquimovil
      this.lovOperacionVista.consultar();
      this.lovOperacionVista.showDialog();
    }
  }

  mostrarLovCtaContable(): void {
    this.lovCtaContable.mfiltros.movimiento = true;
    this.lovCtaContable.consultar();
    this.lovCtaContable.showDialog();
  }

  fijarLovCtaContable(reg: any): void {
    this.rqMantenimiento.ccuenta = reg.registro.pk.ccuenta;
    this.mcampos.ncuenta = reg.registro.nombre;
  }

  /**Muestra lov de operaciones a la vista. */
  mostrarLovOperacionVista(): void {
    if (this.mcampos.cpersona === undefined) {
      this.mostrarMensajeInfo("SELECCIONE UN CLIENTE");
      return;
    }
    this.lovOperacionVista.mfiltrosesp.cestatus = "in ('ACT', 'INA') ";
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

  private getGastosPagar() {
    const mgastos = [];
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const reg = this.lregistros[i];
        if (reg.mdatos.seleccionado !== null && reg.mdatos.seleccionado) {
          mgastos.push(reg.pk.csaldo);
        }
      }
    }
    return mgastos;
  }

  public actualizarMonto() {
    this.mcampos.monto = 0;
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const reg = this.lregistros[i];
        if (reg.mdatos.seleccionado !== null && reg.mdatos.seleccionado) {
          this.mcampos.monto = this.mcampos.monto + this.lregistros[i].monto;
        }
      }
    }
    this.mcampos.monto = parseFloat(this.mcampos.monto.toFixed(2));
    return this.mcampos.monto;
  }

}
