import { Component, OnInit, AfterViewInit, ViewChild, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-pag-operacion-custodio',
  templateUrl: 'pag._operacionCustodio.html',
  styleUrls: ['filtros.scss'],
  standalone: true,
  imports: [SharedModule]
})
export class PagOperacionCustodioComponent extends BaseComponent implements OnInit, AfterViewInit {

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
    consulta.cantidad = 10000;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
    this.mfiltrosesp.cestatus = `in('REC','DNU','DNS')`;
    this.mfiltros.pk_ctipodocumento = this.mcampos.ctipodocumento;
    if (this.tran == 16) {
      this.mfiltrosesp.pk_cdocumento = `in(Select i.pk from TcarOperacion i inner join TcusDocumento d on d.pk.cdocumento = i.pk where d.cestatus in('REC','DNU','DNS') and i.cagencia = ${this.mcampos.cagenciaope} and i.csucursal = ${this.mcampos.csucursalope} and i.fapertura between ${this.fechaToInteger(this.mcampos.finicio)} and ${this.fechaToInteger(this.mcampos.ffin)}) `
    }
  }

  validaFiltrosConsulta(): boolean {
    if (this.tran == 16 && this.estaVacio(this.mcampos.cusuario)) {
      this.mostrarMensajeError('SELECCIONE USUARIO A ENVIAR DOCUMENTOS');
      return false;
    }
    if (this.tran != 16) {
      if (this.estaVacio(this.mfiltros.csucursal) || this.estaVacio(this.mfiltros.cagencia)) {
        this.mostrarMensajeError('SELECCIONE SUCURSAL Y AGENCIA A ENVIAR DOCUMENTOS');
        return false;
      }
    }
    if (this.estaVacio(this.mcampos.ctipodocumento)) {
      this.mostrarMensajeError('SELECCIONE TIPO DE DOCUMENTO');
      return false;
    }
    if (this.tran == 16 && this.estaVacio(this.mcampos.cmotivo)) {
      this.mostrarMensajeError('SELECCIONE MOTIVO');
      return false;
    }
    if (this.tran == 16 && (this.estaVacio(this.mcampos.csucursalope) || this.estaVacio(this.mcampos.cagenciaope))) {
      this.mostrarMensajeError('SELECCIONE SUCURSAL Y AGENCIA QUE PERTENECE EL DOCUMENTO');
      return false;
    }
    if (this.estaVacio(this.mcampos.finicio) || this.estaVacio(this.mcampos.ffin)) {
      this.mostrarMensajeError('INGRESE RANGO DE FECHA');
      return false;
    }

    return true;
  }

  // validaObservacion(): boolean {    
  //   if (this.tran == 16 && this.estaVacio(this.mcampos.obsestadodocumento)) {
  //     this.mostrarMensajeError('INGRESE LA OBSERVACION');
  //     return false;
  //   }
  //   return true;
  // }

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
    if (this.tran == 16) {
      reg.motivocdetalle = this.mcampos.cmotivo;
      reg.motivoccatalogo = 700;
      reg.obsestadodocumento = this.mcampos.obsestadodocumento;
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
        this.lregistrosConsulta[i].motivocdetalle = this.mcampos.cmotivo;
        this.lregistrosConsulta[i].motivoccatalogo = 700;
        this.lregistrosConsulta[i].obsestadodocumento = this.mcampos.obsestadodocumento;
        this.onCrearDetalle.emit(this.lregistrosConsulta[i]);
      }
    }
  }

}