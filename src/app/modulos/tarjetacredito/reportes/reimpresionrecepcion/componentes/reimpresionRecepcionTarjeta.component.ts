import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovTarjetaTransaccionComponent } from '@cima/modulos/tarjetacredito/lov/lovtarjetatransaccion/componentes/lov.tarjetaTransaccion.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { PipesModule } from '@cima/util/pipes/pipes.module';



@Component({
  selector: 'app-reimpresion-recepciontarjeta',
  templateUrl: 'reimpresionRecepcionTarjeta.html',
  standalone: true,
  imports: [SharedModule, LovTarjetaTransaccionComponent, JasperModule, PipesModule],
})
export class ReimpresionRecepcionTarjetaComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovTarjetaTransaccionComponent, { static: false })
  private lovTarjetaTransaccion: LovTarjetaTransaccionComponent;

  @ViewChild(JasperComponent, { static: false })
  public jasper: JasperComponent;

  public mostrarReporte = false;

  totalN: number;

  constructor(router: Router, appService: AppService) {// ya estan definidos los alias
    super(router, appService, 'TtcrTransferenciaDetalle', 'LTRANSFDETALLE', false, true); // true cuendo es pk compuesto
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
    // this.rqConsulta.mdatos.CODIGOCONSULTA = 'TRANSFERENCIA-DENOMINA';
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 'pk.fingreso', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TtcrOperacion', 'nombretarjeta', 'nombretarjeta', 'i.pk=t.pk.coperacion');
    consulta.addSubquery('TtcrOperacion', 'numerotarjeta', 'numerotarjeta', 'i.pk=t.pk.coperacion');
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
    if (resp.cod == 'OK') {
      this.mostrarReporte = true;
    }
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    // this.crearDtoMantenimiento();
    // // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
    // super.grabar({ multiplecommit: false });
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }

  /**Muestra lov de Caja Transferencia */
  mostrarLovCajaTransferencia(): void {
    this.lovTarjetaTransaccion.mfiltros.estatus = 'P';
    this.lovTarjetaTransaccion.mfiltrosigual.cusuariodestino = this.appService.dtoServicios.mradicacion.cusuario;
    this.lovTarjetaTransaccion.consultar();
    this.lovTarjetaTransaccion.showDialog();
  }

  /**Retorno de lov Caja Transferencia. */
  fijarLovCajaTransferenciaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltros.pk_fingreso = reg.registro.fingreso;
      this.mfiltros.pk_cusuarioorigen = reg.registro.cusuarioorigen;
      this.mfiltros.pk_secuencia = reg.registro.secuencia;
      this.mcampos.secuencia = reg.registro.secuencia;
      this.mcampos.nombreSucursalOrigen = reg.registro.nombreSucursalOrigen;
      this.mcampos.nombreAgenciaOrigen = reg.registro.nombreAgenciaOrigen;
      this.mcampos.cusuariodestino = reg.registro.cusuariodestino;
      this.mcampos.csucursalorigen = reg.registro.csucursalorigen;
      this.consultar();
    }
  }

  descargarReporte(): void {
    if (this.estaVacio(this.mcampos.cusuariodestino) || this.estaVacio(this.mfiltros.pk_cusuarioorigen) || this.estaVacio(this.mcampos.csucursalorigen)) {
      return;
    }
    const cestatus = ['REC', 'ESO'];
    // APR aprobado, ENT entregada, REC recibido, ESO entrega a socio.
    this.jasper.nombreReporteJasper = '37/entregatarjetas.jasper';
    this.jasper.nombreArchivo = 'ENTREGA_TARJETAS';
    this.jasper.parametros.fentrega = this.mfiltros.pk_fingreso; // es la fecha que graba al entregar las tarjetas a las sucursales
    this.jasper.parametros.secuencia = this.mcampos.secuencia;
    this.jasper.parametros.cestatus = cestatus;
    this.jasper.parametros.cusuariodestino = this.mcampos.cusuariodestino;
    this.jasper.parametros.csucursaltransfiere = this.appService.dtoServicios.mradicacion.csucursal;
    this.jasper.parametros.cusuarioorigen = this.mfiltros.pk_cusuarioorigen;
    this.jasper.parametros.csucursalorigen = this.mcampos.csucursalorigen;

    this.jasper.generaReporteCore();
  }

}
