import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovDocumentoTransferenciaComponent } from '@cima/modulos/custodio/lov/lovdocumentotransferencia/componentes/lov.documentoTransferencia.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-recepcion-documentos-sucursal',
  templateUrl: 'car.recepcionDocumentosSucursal.html',
  standalone: true,
  imports: [SharedModule, LovDocumentoTransferenciaComponent, JasperModule]
})
export class CarRecepcionDocumentosSucursalComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovDocumentoTransferenciaComponent, { static: true })
  private lovdocumentoTransaccion: LovDocumentoTransferenciaComponent;

  @ViewChild('reporteRecepcionDocCus', { static: false }) jasper: JasperComponent;

  public todos = false;

  public esPagare: boolean = false;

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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 'pk.fingreso', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.addSubquery('TcusTipoDocumento', 'nombre', 'ndocumento', 'i.pk=t.pk.ctipodocumento');
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona=t.cpersona');
    consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.csucursal=t.csucursal');
    consulta.addSubquery('TperPersonaDetalle', 'csocio', 'csocio', 'i.pk.cpersona=t.cpersona');
    consulta.addSubquery('TperPersonaDetalle', 'identificacion', 'identificacion', 'i.pk.cpersona=t.cpersona');
    consulta.addSubquery('TtcrOperacion', 'numerocuenta', 'numerocuentacontrato', 'i.pk = t.pk.coperacion');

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

    if (resp.cod == 'OK') {
      const lreg: any[] = this.rqMantenimiento.lactualizaoperaciones.filter(o => { return o.recibedocumento == false });
      if (lreg.length > 0) {
        this.mostrarMensajeInfo("ALGUNOS DOCUMENTOS NO FUERON RECEPTADOS FISICAMENTE, EL DOCUMENTO VOLVIO A SU ORIGEN")
      }
    }
  }

  /**Muestra lov de Documentos Transferencia */
  mostrarLovDocumentoTransferencia(): void {
    this.lovdocumentoTransaccion.mfiltrosigual.estatus = 'I';
    if (this.tran == 172) {
      this.lovdocumentoTransaccion.mfiltrosigual.cusuariodestino = this.appService.dtoServicios.mradicacion.cusuario;
    } else {
      this.lovdocumentoTransaccion.mfiltrosigual.cagenciadestino = this.appService.dtoServicios.mradicacion.cagencia;
      this.lovdocumentoTransaccion.mfiltrosigual.csucursaldestino = this.appService.dtoServicios.mradicacion.csucursal;
    }
    this.lovdocumentoTransaccion.showDialog();
  }

  /**Retorno de lov Documentos Transferencia. */
  fijarLovDocumentoTransferenciaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltrosigual.pk_fingreso = reg.registro.fingreso;
      this.mfiltrosigual.pk_cusuarioorigen = reg.registro.cusuarioorigen;
      this.mfiltrosigual.pk_secuencia = reg.registro.secuencia;
      this.mcampos = { ...reg.registro };
    }
    this.esPagare = (this.estaVacio(this.lovdocumentoTransaccion.mcampos.ctipodocumento)) ? false :
      (this.lovdocumentoTransaccion.mcampos.ctipodocumento == 'PG') ? true : false;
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

  public descargarReporte(): void {

    if (this.estaVacio(this.mfiltrosigual.pk_fingreso)) {
      this.mostrarMensajeError('NO HA SELECCIONADO NINGÚN DOCUMENTO A RECIBIR');
      return;
    }

    this.jasper.nombreReporteJasper = '7/report_doc_rec_usuario_custodio.jasper';
    this.jasper.nombreArchivo = 'REPORTE_RECEPCION_DOC_CUSTODIO' + this.appService.dtoServicios.mradicacion.fcontable;

    this.jasper.parametros.finicio = this.mfiltrosigual.pk_fingreso;
    this.jasper.parametros.cusuarioorigen = this.mfiltrosigual.pk_cusuarioorigen;
    this.jasper.parametros.secuencia = this.mfiltrosigual.pk_secuencia;
    this.jasper.parametros.ctipodocumento = this.lovdocumentoTransaccion.mcampos.ctipodocumento;

    this.jasper.generaReporteCore();
  }
}
