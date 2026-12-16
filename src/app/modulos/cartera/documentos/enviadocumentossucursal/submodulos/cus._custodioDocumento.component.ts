import { Component, OnInit, AfterViewInit, ViewChild, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-custodio-documento',
  templateUrl: 'cus._custodioDocumento.html',
  standalone: true,
  imports: [SharedModule]
})
export class CusCustodioDocumentoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formulario', { static: true }) formularioSolicitud: NgForm;

  @Output() onCrearDetalle: EventEmitter<any> = new EventEmitter();
  @Output() onLimpiarDetalle: EventEmitter<any> = new EventEmitter();

  public lregistrosConsulta: any[] = [];

  public todos = false;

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
    consulta.addSubqueryPorSentencia('select p.nombre from TcarEstatus p where p.pk = (select a.cestatus from TcarOperacion a where a.pk = t.pk.cdocumento)', 'nestado');
    consulta.cantidad = 500;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
    this.mfiltrosesp.cestatus = ` in('RDU','DNO')`;
    this.mfiltrosigual.cusuariofuncrecepta = this.appService.dtoServicios.mradicacion.cusuario;
    this.mfiltros.pk_ctipodocumento = this.mcampos.ctipodocumento;
    this.mfiltrosesp.freceptafunc = 'between ' + this.fechaToInteger(this.mcampos.finicio) + ' and ' + this.fechaToInteger(this.mcampos.ffin);
  }

  validaFiltrosConsulta(): boolean {
    if (this.estaVacio(this.mcampos.ctipodocumento)) {
      this.mostrarMensajeError('SELECCIONE TIPO DE ARCHIVO');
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
    if (reg.mdatos.enviasucursal == false || reg.mdatos.enviasucursal == 0) {
      this.todos = false;
    }
    this.onCrearDetalle.emit(reg);
  }

  seleccionarTodos() {
    if (this.todos == true) {
      this.onLimpiarDetalle.emit();
    }
    for (const i in this.lregistrosConsulta) {
      if (this.lregistrosConsulta.hasOwnProperty(i)) {
        this.lregistrosConsulta[i].mdatos.enviasucursal = this.todos;
        this.onCrearDetalle.emit(this.lregistrosConsulta[i]);
      }
    }
  }

}