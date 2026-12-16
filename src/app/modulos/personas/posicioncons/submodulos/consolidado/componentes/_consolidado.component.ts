import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ConsultaOperacionComponent } from '@cima/modulos/cartera/consultas/consultaoperacion/componentes/consultaOperacion.component';
import { MovimientosVistaComponent } from './_movimientosVista.component';
import { ConsultaOperacionPlazoComponent } from '../../plazo/componentes/_consultaOperacionPlazo.component';
import { OperacionComponent } from '@cima/modulos/tarjetacredito/mantenimiento/operacion/componentes/operacion.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-consolidado',
  templateUrl: '_consolidado.html',
  standalone: true,
  imports: [SharedModule, MovimientosVistaComponent, ConsultaOperacionPlazoComponent, OperacionComponent, ConsultaOperacionComponent],
})
export class ConsolidadoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild(MovimientosVistaComponent, { static: true })
  movVista: MovimientosVistaComponent;

  @ViewChild(ConsultaOperacionPlazoComponent, { static: true })
  opeDpf: ConsultaOperacionPlazoComponent;


  @ViewChild(OperacionComponent, { static: true })
  opeTarjeta: OperacionComponent;

  @ViewChild(ConsultaOperacionComponent, { static: true })
  opeCar: ConsultaOperacionComponent;

  /*parametros al ejecutar modulo desde otra transaccion */
  public verCreditos: boolean = true;
  public verVista: boolean = true;
  public verPlazo: boolean = true;
  public verTarjeta: boolean = true;
  public soloLectura: boolean = false;
  public soloAhorros: boolean = false;
  /*-----------------------------------*/
  public lcartera = [];

  public lvista = [];

  public lplazo = [];

  public ltarjeta = [];

  public tarjeta: any = {};
  modalDetalleDiferidos = false;
  public diferidoSelect: any = {};

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'CONSOLIDADO', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();

    this.opeCar.esPosicionConsolidada = true;
    this.opeTarjeta.esPosicionConsolidada = true;
  }

  ngAfterViewInit() {
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {
    if (this.estaVacio(this.mcampos.cpersona)) {
      this.mostrarMensajeError('PERSONA REQUERIDA');
    }

    this.rqConsulta.mdatos.cpersona = this.mcampos.cpersona;
    this.rqConsulta.mdatos.CODIGOCONSULTA = 'CONSULTA360_CONS';
    this.rqConsulta.mdatos.otrasrelaciones = true;
    super.consultar();
  }

  public fijarFiltrosConsulta() {

  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    if (resp.cod !== 'OK') {
      return;
    }

    this.lvista = resp.VISTA;
    this.lcartera = resp.CARTERA;
    this.lplazo = resp.PLAZO;
    this.ltarjeta = resp.TARJETA;
    if (this.soloAhorros) {
      this.lvista = resp.VISTA.filter(vista => vista.cproducto === 1 || (vista.cproducto === 2 && vista.ctipoproducto === 2));
    }
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    //
  }

  public postCommit(resp: any, dtoext = null) {
    //
  }

  public consultaMovVista(reg) {
    this.movVista.mcampos.coperacion = reg.coperacion;
    this.movVista.mcampos.ntipoprod = reg.nproducto;
    this.movVista.consultar();
    this.movVista.mostrarDialogoGenerico = true;
  }

  public consultaOpeCartera(reg) {
    this.opeCar.mcampos.cpersona = reg.cpersona;
    this.opeCar.mcampos.coperacion = reg.coperacion;
    this.opeCar.consultar();
    this.opeCar.mostrarDialogoGenerico = true;
  }

  public consultaOpePlazo(reg) {
    this.opeDpf.mcampos.cpersona = reg.cpersona;
    this.opeDpf.mcampos.coperacion = reg.coperacion;
    this.opeDpf.mcampos.csolicitud = reg.csolicitud;
    this.opeDpf.consultar();
    this.opeDpf.mostrarDialogoGenerico = true;
  }

  public consultaOpeTarjeta(reg) {
    this.tarjeta = {};
    this.modalDetalleDiferidos = false;
    this.opeTarjeta.cpersona = reg.cpersona;
    this.opeTarjeta.mcampos.coperacion = reg.coperacion;
    if (reg.datos != undefined)
      this.opeTarjeta.datos = reg.datos;
    else
      this.mostrarMensajeWarn("TARJETA DE CREDITO TIENE PROBLEMAS CON LOS DIFERIDOS");

    this.opeTarjeta.consultar();
    this.opeTarjeta.mostrarDialogoGenerico = true;
    this.tarjeta = reg;
  }

  public verDetalellediferidos(reg) {
    this.diferidoSelect = reg;
    this.modalDetalleDiferidos = true;
  }

}
