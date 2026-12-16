import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';


import { LovCajaTransaccionComponent } from '../../lov/lovcajatransaccion/componentes/lov.cajaTransaccion.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-recepcion-boveda-cajero',
  templateUrl: 'recepcionBovedaCajero.html',
  standalone: true,
  imports: [SharedModule, LovCajaTransaccionComponent, JasperModule],
})
export class RecepcionBovedaCajeroComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovCajaTransaccionComponent, { static: false })
  private lovCajaTransaccion: LovCajaTransaccionComponent;

  totalN: number;

  registroTransferencia: any;

  constructor(router: Router, appService: AppService) {// ya estan definidos los alias
    super(router, appService, 'TcajTransferenciaDenomina', 'LTRANSFDENOMINACION', false, true); // true cuendo es pk compuesto
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {

  }

  crearNuevo() {// primero crea un registro
    super.crearNuevo();
    this.registro.ccompania = this.appService.dtoServicios.mradicacion.ccompania; // esta ligado al usuario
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
    this.rqConsulta.mdatos.CODIGOCONSULTA = 'TRANSFERENCIA-DENOMINA';
    super.consultar();
  }

  private fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    this.total();
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    if (this.estaVacio(this.mcampos.nombreSucursalOrigen)) {
      this.mostrarMensajeError('SUCURSAL REQUERIDA');
      return;
    }
    if (this.estaVacio(this.mcampos.nombreAgenciaOrigen)) {
      this.mostrarMensajeError('AGENCIA REQUERIDA');
      return;
    }
    this.lmantenimiento = []; // Encerar Mantenimiento

    this.rqMantenimiento.cmoneda = this.registroTransferencia.cmoneda;
    this.rqMantenimiento.ftrabajo = this.rqConsulta.mdatos.fectrabajo;
    this.rqMantenimiento.cusuarioorigen = this.rqConsulta.mdatos.cusuarioorigen;
    this.rqMantenimiento.secuencia = this.rqConsulta.mdatos.secuencia;

    this.crearDtoMantenimiento();
    // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
    super.grabar({ multiplecommit: false });
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();
    this.ejecutarConsultaCatalogos();
  }

  total() {
    this.totalN = 0;
    for (const registro of this.lregistros) {
      this.totalN += registro.total;
    }
    this.totalN = parseFloat(this.totalN.toFixed(2));
  }

  /**Muestra lov de Caja Transferencia */
  mostrarLovCajaTransferencia(): void {
    this.lovCajaTransaccion.mfiltros.estatus = 'I';
    if (this.tran === 119) {
      this.lovCajaTransaccion.mfiltros.ctransaccionorigen = 118; // Entrega apertura caja boveda
    }
    if (this.tran === 113) {
      this.lovCajaTransaccion.mfiltrosesp.ctransaccionorigen = 'not in(118)';
    }
    if (this.tran === 125 || this.tran === 127) { // recepcion de boveda atm
      this.lovCajaTransaccion.rqConsulta.mostrarusuariosatm = true;
    } else {
      this.lovCajaTransaccion.rqConsulta.nomostrarusuariosatm = true;
    }
    this.lovCajaTransaccion.mfiltrosigual.cusuariodestino = this.appService.dtoServicios.mradicacion.cusuario;
    this.lovCajaTransaccion.consultar();
    this.lovCajaTransaccion.showDialog();
  }

  /**Retorno de lov Caja Transferencia. */
  fijarLovCajaTransferenciaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registroTransferencia = reg.registro;
      this.rqConsulta.mdatos.fectrabajo = reg.registro.ftrabajo;
      this.rqConsulta.mdatos.cusuarioorigen = reg.registro.cusuarioorigen;
      this.rqConsulta.mdatos.secuencia = reg.registro.secuencia;
      this.mfiltros.pk_fectrabajo = reg.registro.ftrabajo;
      this.mcampos.nombreSucursalOrigen = reg.registro.nombreSucursalOrigen;
      this.mcampos.nombreAgenciaOrigen = reg.registro.nombreAgenciaOrigen;
      this.consultar();
    }
  }

}
