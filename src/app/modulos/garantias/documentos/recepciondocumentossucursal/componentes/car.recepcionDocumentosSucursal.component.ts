import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovDocumentoTransferenciaComponent } from '@cima/modulos/custodio/lov/lovdocumentotransferencia/componentes/lov.documentoTransferencia.component';

@Component({
  selector: 'app-recepcion-documentos-sucursal',
  templateUrl: 'car.recepcionDocumentosSucursal.html',
  standalone: false
})
export class CarRecepcionDocumentosSucursalComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovDocumentoTransferenciaComponent, { static: true })
  private lovdocumentoTransaccion: LovDocumentoTransferenciaComponent;

  public todos = false;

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
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 'pk.fingreso', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TcusTipoDocumento', 'nombre', 'ndocumento', 'i.pk=t.pk.ctipodocumento');
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona=t.cpersona');
    consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.csucursal=t.csucursal');
    consulta.cantidad = 5000;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {

  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    this.lregistros = this.lregistros.map(o => {
      o.mdatos.recibedocumento = false;
      return o
    });
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    if (this.estaVacio(this.mcampos.fingreso) || this.estaVacio(this.mcampos.cusuarioorigen) || this.estaVacio(this.mcampos.secuencia)) {
      return this.mostrarMensajeError('SELECCIONAR TRANSFERENCIA');
    }
    this.lmantenimiento = []; // Encerar Mantenimiento

    this.rqMantenimiento.fingreso = this.mcampos.fingreso;
    this.rqMantenimiento.cusuarioorigen = this.mcampos.cusuarioorigen;
    this.rqMantenimiento.secuencia = this.mcampos.secuencia;

    // Los registros de la consulta se mapea para enviar solo datos relevantes
    this.rqMantenimiento.lactualizaoperaciones = this.lregistros
      .map(o => { return { recibedocumento: o.mdatos.recibedocumento, cdocumento: o.pk.coperacion, ctipodocumento: o.pk.ctipodocumento } });

    // super.addMantenimientoPorAlias(this.alias, this.getMantenimiento(1));
    super.grabar({ multiplecommit: false });
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }

  /**Muestra lov de Documentos Transferencia */
  mostrarLovDocumentoTransferencia(): void {
    this.lovdocumentoTransaccion.mfiltros.estatus = 'I';
    if (this.tran == 172) {
      this.lovdocumentoTransaccion.mfiltrosigual.cusuariodestino = this.appService.dtoServicios.mradicacion.cusuario;
    } else {
      this.lovdocumentoTransaccion.mfiltros.cagenciadestino = this.appService.dtoServicios.mradicacion.cagencia;
      this.lovdocumentoTransaccion.mfiltros.csucursaldestino = this.appService.dtoServicios.mradicacion.csucursal;
    }
    this.lovdocumentoTransaccion.showDialog();
  }

  /**Retorno de lov Documentos Transferencia. */
  fijarLovDocumentoTransferenciaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltros.pk_fingreso = reg.registro.fingreso;
      this.mfiltros.pk_cusuarioorigen = reg.registro.cusuarioorigen;
      this.mfiltros.pk_secuencia = reg.registro.secuencia;
      this.mcampos = { ...reg.registro };
    }
    this.consultar();
  }

  enviarRegistro(reg) {
    if (reg.mdatos.recibedocumento == false || reg.mdatos.recibedocumento == 0) {
      this.todos = false;
    }
  }

  seleccionarTodos() {
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        this.lregistros[i].mdatos.recibedocumento = this.todos;
      }
    }
  }

}
