import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';

import { SelectItem } from 'primeng/api';
import { MensajesRechazadosComponent } from '../../util/mensajes/mensajesRechazados.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { MensajesRechazadosModule } from '../../util/mensajes/mensajesRechazados.module';


@Component({
  selector: 'app-boveda-agencia',
  templateUrl: 'bovedaAgencia.html',
  standalone: true,
  imports: [SharedModule, MensajesRechazadosModule],
})
export class BovedaAgenciaComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;
  @ViewChild('tbldenomina', { static: false }) tbldenomina: ElementRef;

  @ViewChild(MensajesRechazadosComponent, { static: false })
  private mensajesRechazados: MensajesRechazadosComponent;

  public lmonedas: SelectItem[] = [{ label: '...', value: null }];
  public lsucursales: SelectItem[] = [{ label: '...', value: null }];
  public lagencias: SelectItem[] = [{ label: '...', value: null }];
  public lagenciastotal: SelectItem[] = [{ label: '...', value: null }];
  public lventanillafiltrada: SelectItem[] = [{ label: '...', value: null }];

  totalN: number;

  constructor(router: Router, appService: AppService) {// ya estan definidos los alias
    super(router, appService, 'TcajTransferenciaDenomina', 'LTRANSFDENOMINACION', false, true); // true cuendo es pk compuesto
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);

    this.consultarCatalogos();
  }

  ngAfterViewInit() {

  }

  crearNuevo() {// primero crea un registro
    super.crearNuevo();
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
    this.rqConsulta.mdatos.CODIGOCONSULTA = 'DENOMINA-TRANS-BOVEDA';
    this.rqConsulta.mdatos.cmoneda = this.mfiltros.cmoneda;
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
    if (this.estaVacio(this.mfiltros.pk_csucursal)) {
      this.mostrarMensajeError('SUCURSAL REQUERIDA');
      return;
    }
    if (this.estaVacio(this.mfiltros.pk_cagencia)) {
      this.mostrarMensajeError('AGENCIA REQUERIDA');
      return;
    }
    if (this.estaVacio(this.mfiltros.pk_ventanilla)) {
      this.mostrarMensajeError('VENTANILLA REQUERIDA');
      return;
    }
    if (this.totalN === undefined || this.totalN <= 0) {
      this.mostrarMensajeError('MONTO A TRANSFERIR REQUERIDO');
      return;
    }
    this.lmantenimiento = []; // Encerar Mantenimiento

    this.rqMantenimiento.cmoneda = this.mfiltros.cmoneda;
    this.rqMantenimiento.csucursaldestino = this.mfiltros.pk_csucursal;
    this.rqMantenimiento.cagenciadestino = this.mfiltros.pk_cagencia;
    this.rqMantenimiento.ventanilla = this.mfiltros.pk_ventanilla;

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
    this.mensajesRechazados.procesarMensajes(resp);
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();
    const consultaMoneda = super.crearConsulta('TgenMoneda', 'Y', 't.nombre', {}, {});
    this.addConsultaCatalogos('MONEDAS', consultaMoneda, this.lmonedas, this.llenarMonedas, 'pk', this.componentehijo);
    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
    consultaSucursal.cantidad = 1000;
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');
    const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
    consultaAgencia.cantidad = 1000;
    this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, super.llenaListaCatalogo);
    this.ejecutarConsultaCatalogos();
  }

  consultarCatalogosVentanilla(): any {
    this.encerarConsultaCatalogos();
    const consultaVentanilla = super.crearConsulta('TgenVentanillaExtension', 'Y', 't.pk', { pk_csucursal: this.mfiltros.pk_csucursal, pk_cagencia: this.mfiltros.pk_cagencia }, {});
    consultaVentanilla.cantidad = 1000;
    this.addConsultaCatalogos('VENTANILLA', consultaVentanilla, null, null);
    this.ejecutarConsultaCatalogos();
  }


  postQueryCatalogos(resp) {
    console.log('VERIFICANDO INFORMAICON', resp)
    this.lventanillafiltrada = [{ label: '...', value: null }];

    if (!this.estaVacio(resp.VENTANILLA)) {
      for (const item of resp.VENTANILLA) {
        this.lventanillafiltrada.push({ label: item.nombre, value: item.pk.cventanillaextension });
      }
    }
  }

  public llenarMonedas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
    super.llenaListaCatalogo(pLista, pListaResp, campopk, false, componentehijo);

    componentehijo.mfiltros.cmoneda = pLista[0].value;
    componentehijo.consultar();
  }

  subTotal(reg: any) {
    reg.esnuevo = true;
    let tmpTotal = reg.valordenominacion * Number(reg.cantidad);
    tmpTotal = parseFloat(tmpTotal.toFixed(2));
    reg.total = tmpTotal;
    this.total();
  }

  total() {
    this.totalN = 0;
    for (const registro of this.lregistros) {
      this.totalN += registro.total;
    }
    this.totalN = parseFloat(this.totalN.toFixed(2));
  }

  cambiarSucursal(event: any) {
    this.fijarListaAgencias(Number(event.value));
    this.mfiltros.pk_cagencia = null;
    this.mfiltros.pk_ventanilla = null;
  }

  cambiarAgencia() {
    this.mfiltros.pk_ventanilla = null;
    this.consultarCatalogosVentanilla();
    setTimeout(() => {
      this.tbldenomina['el'].nativeElement.getElementsByTagName('input')[0].focus();
    }, 0);
  }


  fijarListaAgencias(csucursal: any) {
    this.lagencias = [];
    this.lagencias.push({ label: '...', value: null });
    for (const i in this.lagenciastotal) {
      if (this.lagenciastotal.hasOwnProperty(i)) {
        const reg: any = this.lagenciastotal[i];
        if (reg !== undefined && reg.value !== '' && reg.value !== null && reg.value.csucursal === Number(csucursal)) {
          this.lagencias.push({ label: reg.label, value: reg.value.cagencia });
        }
      }
    }
  }

}
