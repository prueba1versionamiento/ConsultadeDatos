import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';


import { LovCajaTransaccionComponent } from '../../lov/lovcajatransaccion/componentes/lov.cajaTransaccion.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-recepcion-cajero-boveda',
  templateUrl: 'recepcionCajeroBoveda.html',
  standalone: true,
  imports: [SharedModule, LovCajaTransaccionComponent, JasperModule],
})
export class RecepcionCajeroBovedaComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovCajaTransaccionComponent, { static: false })
  private lovCajaTransaccion: LovCajaTransaccionComponent;

  @ViewChild('reptransacefe', { static: false })
  public jasper: JasperComponent;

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
    if (this.estaVacio(this.mcampos.cusuarioorigen)) {
      this.mostrarMensajeError('USUARIO REQUERIDO');
      return;
    }
    if (this.estaVacio(this.mcampos.ftrabajo)) {
      this.mostrarMensajeError('FECHA REQUERIDA');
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
    this.lovCajaTransaccion.mfiltros.cagenciadestino = this.appService.dtoServicios.mradicacion.cagencia;
    this.lovCajaTransaccion.mfiltros.csucursaldestino = this.appService.dtoServicios.mradicacion.csucursal;
    if (this.tran === 116) {
      this.lovCajaTransaccion.mfiltrosesp.escierrecaja = 'is null';
    }
    if (this.tran === 123) {
      this.lovCajaTransaccion.mfiltrosigual.escierrecaja = 1;
    }
    this.lovCajaTransaccion.consultar();
    this.lovCajaTransaccion.showDialog();
  }

  /**Retorno de lov de Caja Transferencia. */
  fijarLovCajaTransferenciaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registroTransferencia = reg.registro;
      this.rqConsulta.mdatos.fectrabajo = reg.registro.ftrabajo;
      this.rqConsulta.mdatos.cusuarioorigen = reg.registro.cusuarioorigen;
      this.rqConsulta.mdatos.secuencia = reg.registro.secuencia;
      this.mfiltros.pk_fectrabajo = reg.registro.ftrabajo;
      this.mcampos.cusuarioorigen = reg.registro.cusuarioorigen;
      this.mcampos.ftrabajo = reg.registro.ftrabajo;
      this.mcampos.faltante = reg.registro.faltante;
      this.mcampos.sobrante = reg.registro.sobrante;
      this.mcampos.mensaje = reg.registro.mensaje;
      this.consultar();
    }
  }


  // Inicia MANTENIMIENTO *********************
  rechazarRecepcionCierreCaja(): void {
    if (this.estaVacio(this.mcampos.mensaje)) {
      this.mostrarMensajeError('MENSAJE A ANULAR RECEPCIÓN DE EFECTIVO REQUERIDA');
      return;
    }

    if (this.tran === 116 || this.tran === 123) {
      this.mostrarDialogoGenerico = true;
    } else {
      this.ejecutarReverso(null)
    }

  }

  aceptarformulario(): void {
    if (this.estaVacio(this.mcampos.descripcion)) {
      this.mostrarMensajeError('EL COMENTARIO ES REQUERIDO');
      return;
    }
    this.mostrarDialogoGenerico = false;
    this.ejecutarReverso(this.mcampos.descripcion);
  }

  public ejecutarReverso(comentario: string) {
    this.rqMantenimiento.reverso = 'Y';
    this.rqMantenimiento.mensajereverso = this.mcampos.mensaje;
    this.rqMantenimiento.cmodulo = 4;
    this.rqMantenimiento.ctransaccion = 98;
    if (!this.estaVacio(comentario)) {
      this.rqMantenimiento.comentarioreverso = comentario;
    }
    super.grabar({ multiplecommit: false });
  }


  public descargarReporte(): void {

    if (this.estaVacio(this.mcampos.cusuarioorigen)) {
      this.mostrarMensajeError('USUARIO REQUERIDO');
      return;
    }

    if (this.estaVacio(this.mcampos.ftrabajo)) {
      this.mostrarMensajeError('FECHA REQUERIDA');
      return;
    }
    this.jasper.nombreReporteJasper = '4/transacciones_generales.jasper';
    this.jasper.nombreArchivo = 'Transacciones Generales';

    // Agregar parametros
    this.jasper.parametros.fcorte = this.mcampos.ftrabajo;
    this.jasper.parametros.usuariocajero = this.mcampos.cusuarioorigen;

    this.jasper.generaReporteCore();
  }

}
