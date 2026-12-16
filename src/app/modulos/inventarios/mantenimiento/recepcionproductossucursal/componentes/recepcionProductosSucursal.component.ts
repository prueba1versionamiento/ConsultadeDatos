import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovProductoTransferenciaComponent } from '@cima/modulos/inventarios/lov/lovproductostransferencia/componentes/lov.productoTransferencia.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-recepcion-productos-sucursal',
  templateUrl: 'recepcionProductosSucursal.html',
  standalone: true,
  imports: [SharedModule, LovProductoTransferenciaComponent, JasperModule]
})
export class RecepcionProductosSucursalComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovProductoTransferenciaComponent, { static: false })
  private lovProductosTransferencia: LovProductoTransferenciaComponent;

  @ViewChild(JasperComponent, { static: false })
  public jasper: JasperComponent;

  public mostrargrabar = true;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TinvTransferenciaDetalle', 'LTRANSFDETALLE', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 'pk.fingreso', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.addSubquery('TinvOperacion', 'nombre', 'nproducto', 'i.pk = t.pk.coperacion');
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
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    if (this.estaVacio(this.mcampos.nombreSucursalOrigen) || this.estaVacio(this.mcampos.nombreAgenciaOrigen)) {
      this.mostrarMensajeError('SUCURSAL Y AGENCIA REQUERIDA');
      return;
    }
    this.lmantenimiento = []; // Encerar Mantenimiento

    this.rqMantenimiento.fingreso = this.mcampos.fingreso;
    this.rqMantenimiento.cusuarioorigen = this.mcampos.cusuarioorigen;
    this.rqMantenimiento.secuencia = this.mcampos.secuencia;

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

  /**Muestra lov de Caja Transferencia */
  mostrarLovInventarioTransferencia(): void {
    this.lovProductosTransferencia.mfiltrosigual.estatus = 'I';
    this.lovProductosTransferencia.mfiltrosigual.csucursaldestino = this.appService.dtoServicios.mradicacion.csucursal;
    this.lovProductosTransferencia.mfiltrosigual.cagenciadestino = this.appService.dtoServicios.mradicacion.cagencia;
    this.lovProductosTransferencia.showDialog();
  }

  /**Retorno de lov Caja Transferencia. */
  fijarLovInventarioTransferenciaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos = { ...reg.registro };
      this.mfiltrosigual.pk_fingreso = reg.registro.fingreso;
      this.mfiltrosigual.pk_cusuarioorigen = reg.registro.cusuarioorigen;
      this.mfiltrosigual.pk_secuencia = reg.registro.secuencia;
      this.consultar();
    }
  }

  descargarReporte(): void {
    // if (this.estaVacio(this.mcampos.cusuariodestino) || this.estaVacio(this.mfiltros.pk_cusuarioorigen) || this.estaVacio(this.mcampos.csucursalorigen)) {
    //   return;
    // }
    // const cestatus = ['REC'];

    // this.jasper.nombreReporteJasper = '37/entregatarjetas.jasper';
    // this.jasper.nombreArchivo = 'ENTREGA_TARJETAS';
    // this.jasper.parametros.fentrega = this.mfiltros.pk_fingreso; // es la fecha que graba al entregar las tarjetas a las sucursales
    // this.jasper.parametros.secuencia = this.mcampos.secuencia;
    // this.jasper.parametros.cestatus = cestatus;
    // this.jasper.parametros.cusuariodestino = this.mcampos.cusuariodestino;
    // this.jasper.parametros.csucursaltransfiere = this.appService.dtoServicios.mradicacion.csucursal;
    // this.jasper.parametros.cusuarioorigen = this.mfiltros.pk_cusuarioorigen;
    // this.jasper.parametros.csucursalorigen = this.mcampos.csucursalorigen;

    // this.jasper.generaReporteCore();
  }

}
