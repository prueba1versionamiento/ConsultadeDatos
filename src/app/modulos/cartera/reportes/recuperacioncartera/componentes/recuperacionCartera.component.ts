import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovCuentasContablesComponent } from '../../../../contabilidad/lov/cuentascontables/componentes/lov.cuentasContables.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';

import { LSucursales } from '../../lSucursales';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-recuperacion-cartera',
  templateUrl: 'recuperacionCartera.html',
  standalone: true,
  imports: [SharedModule, JasperModule],
})
export class RecuperacionCarteraComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovCuentasContablesComponent, { static: false })
  private lovcuentasContables: LovCuentasContablesComponent;

  @ViewChild(JasperComponent, { static: false })
  public jasper: JasperComponent;

  private lSuc: LSucursales;

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];
  public lsucursales2: SelectItem[] = [];
  public lagenciastotal: any = [];
  public lagencias: SelectItem[] = [{ label: '...', value: null }];
  private lovcuentainicio = true;
  public todasLasSucursales = true;
  public todasLasCuentas = true;
  public filtrossucursal = false;


  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'RECUPERACIONCARTERA', false, false);
    this.componentehijo = this;
    this.lSuc = new LSucursales(this.lsucursales, this.lsucursales2);
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
  }

  actualizar() {
  }

  eliminar() {
  }

  cancelar() {
  }


  // Inicia CONSULTA *********************
  consultar() {
    this.rqConsulta.CODIGOCONSULTA = 'RANGOS-CONTABILIDAD';
    super.consultar();
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    this.mcampos.resp = resp;
    this.mcampos.sucinicio = resp.sucinicio;
    this.mcampos.sucfin = resp.sucfin;
    this.mcampos.ageinicio = resp.ageinicio;
    this.mcampos.agefin = resp.agefin;
    this.mcampos.cuentainicio = resp.cuentainicio;
    this.mcampos.cuentafin = resp.cuentafin;

    this.lSuc.ordenar();
    this.lSuc.llenarSucursales2();
    this.lSuc.cambiarTodas(this.mcampos.sucinicio, this.mcampos.sucfin);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    // No tiene grabar.
  }

  // Actualiza sucursal de inicio y fin.
  public actualizarTodasSucursales() {
    if (this.todasLasSucursales) {
      this.mcampos.sucinicio = this.mcampos.resp.sucinicio;
      this.mcampos.sucfin = this.mcampos.resp.sucfin;

      this.lSuc.cambiarTodas(this.mcampos.sucinicio, this.mcampos.sucfin);
    }
  }

  public actualizarTodasCuentas() {
    if (this.todasLasCuentas) {
      this.mcampos.cuentainicio = this.mcampos.resp.cuentainicio;
      this.mcampos.cuentafin = this.mcampos.resp.cuentafin;
    }
  }

  // Valida si la sucursal inicio y sucursal fin son iguales.
  public isMismaSucursal(): boolean {
    if (this.mcampos.sucinicio === this.mcampos.sucfin) {
      return true;
    }
    return false;
  }

  /**Muestra lov de cuentas contables */
  public mostrarlovcuentasContablesIni(): void {
    this.lovcuentainicio = true;
    this.lovcuentasContables.mfiltros.movimiento = true;
    this.lovcuentasContables.showDialog();
  }

  /**Muestra lov de cuentas contables */
  public mostrarlovcuentasContablesFin(): void {
    this.lovcuentainicio = false;
    this.lovcuentasContables.mfiltros.movimiento = true;
    this.lovcuentasContables.showDialog();
  }

  /**Retorno de lov de cuentas contables. */
  public fijarLovCuentasContableSelec(reg: any): void {
    if (reg.registro !== undefined) {
      if (this.lovcuentainicio) {
        this.mcampos.cuentainicio = reg.registro.pk.ccuenta;
      } else {
        this.mcampos.cuentafin = reg.registro.pk.ccuenta;
      }

    }
  }

  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();

    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
    consultaSucursal.cantidad = 50;
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, this.llenaListaCatalogo, 'pk.csucursal', null, false);

    const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
    consultaAgencia.cantidad = 500;
    this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);

    this.ejecutarConsultaCatalogos();
  }

  public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
    componente.lagenciastotal = pListaResp;
    componente.consultar();
  }

  fijarListaAgencias(csucursal: any) {
    this.lSuc.hasta(this.mcampos.sucinicio);
    this.lagencias = [];
    this.lagencias.push({ label: '...', value: null });
    for (const i in this.lagenciastotal) {
      if (this.lagenciastotal.hasOwnProperty(i)) {
        const reg: any = this.lagenciastotal[i];
        if (reg !== undefined && reg.value !== null && reg.pk.csucursal === Number(csucursal)) {
          this.lagencias.push({ label: reg.nombre, value: reg.pk.cagencia });
        }
      }
    }
  }

  descargarReporte(): void {
    this.jasper.nombreReporteJasper = '7/recuperacion.jasper';
    this.jasper.nombreArchivo = 'RECUPERACION-CARTERA';

    // Agregar parametros
    if (this.filtrossucursal) {
      this.jasper.parametros.sucursalinicio = this.mcampos.sucinicio;
      this.jasper.parametros.sucursalfin = this.mcampos.sucfin;
      if (this.mcampos.sucinicio !== this.mcampos.sucfin) {
        this.jasper.parametros.agenciainicio = this.mcampos.resp.sucinicio;
        this.jasper.parametros.agenciafin = this.mcampos.resp.sucfin;
      } else {
        this.jasper.parametros.agenciainicio = this.mcampos.ageinicio;
        this.jasper.parametros.agenciafin = this.mcampos.agefin;
      }

    }

    this.jasper.parametros.fdesde = super.fechaToInteger(this.mcampos.fdesde);
    this.jasper.parametros.fhasta = super.fechaToInteger(this.mcampos.fhasta);

    this.jasper.generaReporteCore();
  }

  estadoTodas(): void {
    this.lSuc.estadoTodas(this.mcampos.sucinicio, this.mcampos.sucfin);
  }
}
