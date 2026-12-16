import { Component, OnInit, AfterViewInit, ViewChild, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-pagares',
  templateUrl: 'cus._pagares.html',
  standalone: true,
  imports: [SharedModule]
})
export class CusPagaresComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formulario', { static: true }) formularioSolicitud: NgForm;

  @Output() onCrearDetalle: EventEmitter<any> = new EventEmitter();
  @Output() onLimpiarDetalle: EventEmitter<any> = new EventEmitter();

  public lregistrosConsulta: any[] = [];

  public seleccionado: boolean = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcusDocumento', 'TCUSDOCUMENTO', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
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

  public consultarSiminalar(reg: any, mcampos: any) {
    this.mcampos = mcampos;
    this.mcampos.pk = reg.pk;
    this.mcampos.monto = reg.mdatos.monto;
    this.consultar();
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cdocumento', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona = t.cpersona and i.pk.ccompania = 1 ');
    consulta.addSubquery('TperPersonaDetalle', 'csocio', 'csocio', 'i.pk.cpersona=t.cpersona');
    consulta.addSubquery('TperPersonaDetalle', 'identificacion', 'identificacion', 'i.pk.cpersona=t.cpersona');
    consulta.addSubquery('TcarOperacion', 'montooriginal', 'monto', 'i.pk=t.pk.cdocumento');
    consulta.cantidad = 10000;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
    this.mfiltros.pk_ctipodocumento = this.mcampos.ctipodocumento;
    // this.mfiltros.cinstfinanciera = this.mcampos.cinstfinanciera;
    this.mfiltrosesp.cinstfinanciera = ' is null ';
    this.mfiltrosesp.cestatus = `in('REC')`;
    this.mfiltrosesp.fcustodiorecepta = 'between ' + this.fechaToInteger(this.mcampos.finicio) + ' and ' + this.fechaToInteger(this.mcampos.ffin);
    this.mfiltrosesp.pk_cdocumento = `in(Select i.pk from TcarOperacion i inner join TcusDocumento d on d.pk.cdocumento = i.pk where d.pk.cdocumento not in('${this.mcampos.pk.cdocumento}') and d.cestatus ${this.mfiltrosesp.cestatus} and i.cagencia = ${this.mcampos.cagenciaope} and i.csucursal = ${this.mcampos.csucursalope} and i.montooriginal >= ${this.mcampos.monto})`;
  }

  validaFiltrosConsulta(): boolean {
    if (this.estaVacio(this.mcampos.ctipodocumento)) {
      this.mostrarMensajeError('SELECCIONE TIPO DE DOCUMENTO');
      return false;
    }
    if (this.estaVacio(this.mcampos.csucursalope) || this.estaVacio(this.mcampos.cagenciaope)) {
      this.mostrarMensajeError('SELECCIONE SUCURSAL Y AGENCIA QUE PERTENECE EL DOCUMENTO');
      return false;
    }
    if (this.estaVacio(this.mcampos.finicio) || this.estaVacio(this.mcampos.ffin)) {
      this.mostrarMensajeError('INGRESE RANGO DE FECHA');
      return false;
    }

    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    if (resp.cod == 'OK') {
      this.lregistrosConsulta = [...this.lregistros];
      this.onLimpiarDetalle.emit();
    }
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
  }

  validaGrabar() {
    return true
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  enviarRegistro(reg) {
    this.seleccionado = reg.mdatos.enviasucursal;
    if (reg.mdatos.enviasucursal == false || reg.mdatos.enviasucursal == 0) {
      delete reg.mdatos.cdocumentosustituye;
      this.onLimpiarDetalle.emit();
      return;
    }
    reg.mdatos.cdocumentosustituye = this.mcampos.pk.cdocumento;
    this.onCrearDetalle.emit(reg);
  }

}