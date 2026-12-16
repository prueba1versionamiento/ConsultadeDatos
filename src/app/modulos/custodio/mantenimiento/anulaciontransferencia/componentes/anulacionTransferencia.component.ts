import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovDocumentoTransferenciaComponent } from '../../../lov/lovdocumentotransferencia/componentes/lov.documentoTransferencia.component';
import { CusCustodioDocumentoComponent } from '../submodulos/cus._custodioDocumento.component';
import { OperacionesCustodioComponent } from '../submodulos/_operacionesCustodios.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-anulacion-transferencia',
  templateUrl: 'anulaciontransferencia.html',
  standalone: true,
  imports: [SharedModule, LovDocumentoTransferenciaComponent, CusCustodioDocumentoComponent, OperacionesCustodioComponent],
})
export class AnulacionTransferenciaSucursalComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovDocumentoTransferenciaComponent, { static: true })
  private lovdocumentoTransaccion: LovDocumentoTransferenciaComponent;

  @ViewChild(CusCustodioDocumentoComponent, { static: true })
  private custodioDocumentoComponente: CusCustodioDocumentoComponent;

  @ViewChild(OperacionesCustodioComponent, { static: true })
  private operacionesCustodioComponente: OperacionesCustodioComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcusTransferenciaDetalle', 'LTRANSFDETALLE', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.lovdocumentoTransaccion.mostrarSucursal = false;
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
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

  public crearDtoConsulta() {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 'pk.fingreso', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.addSubquery('TcusTipoDocumento', 'nombre', 'ndocumento', 'i.pk=t.pk.ctipodocumento');
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona=t.cpersona');
    consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.csucursal=t.csucursal');
    consulta.addSubquery('TperPersonaDetalle', 'csocio', 'csocio', 'i.pk.cpersona=t.cpersona');
    consulta.addSubquery('TperPersonaDetalle', 'identificacion', 'identificacion', 'i.pk.cpersona=t.cpersona');
    consulta.cantidad = 5000;
    this.addConsultaPorAlias(this.alias, consulta);

    const conCustodioDocumento = this.custodioDocumentoComponente.crearDtoConsulta();
    this.addConsultaPorAlias(this.custodioDocumentoComponente.alias, conCustodioDocumento);

    const conCarOperacionCustodio = this.operacionesCustodioComponente.crearDtoConsulta();
    this.addConsultaPorAlias(this.operacionesCustodioComponente.alias, conCarOperacionCustodio);
  }

  private fijarFiltrosConsulta() {
    this.custodioDocumentoComponente.mfiltrosesp.pk_cdocumento = ` in(select i.pk.coperacion from TcusTransferenciaDetalle i where i.pk.fingreso = ${this.mfiltrosigual.pk_fingreso} and i.pk.cusuarioorigen = '${this.mfiltrosigual.pk_cusuarioorigen}' and i.pk.secuencia = ${this.mfiltrosigual.pk_secuencia} and i.pk.ctipodocumento = '${this.mcampos.ctipodocumento}' ) `;
    this.operacionesCustodioComponente.mfiltrosesp.pk_coperacion = ` in(select i.pk.coperacion from TcusTransferenciaDetalle i where i.pk.fingreso = ${this.mfiltrosigual.pk_fingreso} and i.pk.cusuarioorigen = '${this.mfiltrosigual.pk_cusuarioorigen}' and i.pk.secuencia = ${this.mfiltrosigual.pk_secuencia} and i.pk.ctipodocumento = '${this.mcampos.ctipodocumento}' ) `;
    this.custodioDocumentoComponente.mfiltros.pk_ctipodocumento = this.mcampos.ctipodocumento;
    this.operacionesCustodioComponente.mfiltros.pk_ctipodocumento = this.mcampos.ctipodocumento;
    if (this.mod == 7 && this.tran == 64) {
      this.operacionesCustodioComponente.mfiltrosesp.docrecibecustodio = ' is null and frecibecustodio is null';
    }
  }

  validaFiltrosConsulta(): boolean {
    if (this.estaVacio(this.mfiltrosigual.pk_fingreso) || this.estaVacio(this.mfiltrosigual.pk_cusuarioorigen) || this.estaVacio(this.mfiltrosigual.pk_secuencia) || this.estaVacio(this.mcampos.ctipodocumento)) {
      this.mostrarMensajeError('SELECCIONAR TRANSFERENCIA');
      return false;
    }
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    this.custodioDocumentoComponente.postQuery(resp);
    this.operacionesCustodioComponente.postQuery(resp);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    if (this.estaVacio(this.mcampos.fingreso) || this.estaVacio(this.mcampos.cusuarioorigen) || this.estaVacio(this.mcampos.secuencia) || this.estaVacio(this.mcampos.ctipodocumento)) {
      this.mostrarMensajeError('SELECCIONAR TRANSFERENCIA');
      return;
    }
    this.lmantenimiento = []; // Encerar Mantenimiento

    this.rqMantenimiento.fingreso = this.mcampos.fingreso;
    this.rqMantenimiento.cusuarioorigen = this.mcampos.cusuarioorigen;
    this.rqMantenimiento.secuencia = this.mcampos.secuencia;

    this.eliminarRegistrosTablas();
    this.actualizarEstadosTablas();

    super.addMantenimientoPorAlias(this.alias, this.getMantenimiento(1));
    super.addMantenimientoPorAlias(this.custodioDocumentoComponente.alias, this.custodioDocumentoComponente.getMantenimiento(2));
    super.addMantenimientoPorAlias(this.operacionesCustodioComponente.alias, this.operacionesCustodioComponente.getMantenimiento(3));
    super.grabar({ multiplecommit: false });
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
    this.custodioDocumentoComponente.postCommit(resp);
    this.operacionesCustodioComponente.postCommit(resp);
  }

  /**Muestra lov de Documentos Transferencia */
  mostrarLovDocumentoTransferencia(): void {
    this.lovdocumentoTransaccion.mfiltros.estatus = 'I';
    this.lovdocumentoTransaccion.mfiltros.pk_cusuarioorigen = this.appService.dtoServicios.mradicacion.cusuario;
    // filtros consulta avanzada
    this.lovdocumentoTransaccion.rqConsulta.mdatos.consultapormodulo = true;
    this.lovdocumentoTransaccion.rqConsulta.mdatos.cmoduloorigen = this.mod;
    this.lovdocumentoTransaccion.showDialog();
  }

  /**Retorno de lov Documentos Transferencia. */
  fijarLovDocumentoTransferenciaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltrosigual.pk_fingreso = reg.registro.fingreso;
      this.mfiltrosigual.pk_cusuarioorigen = reg.registro.cusuarioorigen;
      this.mfiltrosigual.pk_secuencia = reg.registro.secuencia;
      this.mcampos = { ...reg.registro };

      if (this.mcampos.ctipodocumento == 'PG') {
        this.operacionesCustodioComponente.entityBean = 'TcarOperacionCustodio';
        this.operacionesCustodioComponente.alias = 'TCAROPERACIONCUSTODIO';
      }
      if (this.mcampos.ctipodocumento == 'CN') {
        this.operacionesCustodioComponente.entityBean = 'TtcrOperacionCustodio';
        this.operacionesCustodioComponente.alias = 'TTCROPERACIONCUSTODIO';
      }
      if (this.mcampos.ctipodocumento == 'HT') {
        this.operacionesCustodioComponente.entityBean = 'TgarOperacionCustodio';
        this.operacionesCustodioComponente.alias = 'TGAROPERACIONCUSTODIO';
      }

      this.consultar();
    }
  }

  private eliminarRegistrosTablas() {
    if (this.mod == 7 && this.tran == 64) { // Anulación documentos enviados al custodio
      this.operacionesCustodioComponente.eliminacionMasivaRegistros();
    }
  }

  private actualizarEstadosTablas() {
    if (this.mod == 43 && this.tran == 14) { // Anulación documentos enviados al usuario
      this.custodioDocumentoComponente.actualizacionMasivaRegistros();
    }

  }

}
