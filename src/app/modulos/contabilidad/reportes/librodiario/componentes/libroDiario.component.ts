import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovCuentasContablesComponent } from '../../../lov/cuentascontables/componentes/lov.cuentasContables.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../../util/componentes/jasper/jasper.module';
@Component({
  selector: 'app-libro-diario',
  templateUrl: 'libroDiario.html',
  standalone: true,
  imports: [SharedModule, LovCuentasContablesComponent, JasperModule],
})
export class LibroDiarioComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovCuentasContablesComponent, { static: false })
  private lovcuentasContables: LovCuentasContablesComponent;

  @ViewChild(JasperComponent, { static: false })
  public jasper: JasperComponent;

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];
  public lagenciastotal: any = [];
  public lagencias: SelectItem[] = [{ label: '...', value: null }];
  public ltipocomprobante: SelectItem[] = [{ label: '...', value: null }];
  public lmodulos: SelectItem[] = [{ label: '...', value: null }];
  private lovcuentainicio = true;
  public todasLasSucursales = true;
  public todasLasCuentas = true;


  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'LIBRODIARIO', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();
  }

  ngAfterViewInit() {
    this.ltipocomprobante.push({ label: 'AUTOMÁTICO', value: 1 });
    this.ltipocomprobante.push({ label: 'MANUAL', value: 0 });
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

    const consultamod = super.crearConsulta('TgenModulo', 'Y', 't.nombre', {}, {});
    consultamod.cantidad = 200;
    this.addConsultaCatalogos('MODULOS', consultamod, this.lmodulos, this.llenaListaCatalogo, 'pk');

    this.ejecutarConsultaCatalogos();
  }

  public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
    componente.lagenciastotal = pListaResp;
    componente.consultar();
  }

  fijarListaAgencias(csucursal: any) {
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
    this.jasper.nombreReporteJasper = '10/librodiario.jasper';
    this.jasper.nombreArchivo = 'LIBRO-DIARIO';

    // Agregar parametros
    this.jasper.parametros.sucursalinicio = this.mcampos.sucinicio;
    this.jasper.parametros.sucursalfin = this.mcampos.sucfin;
    if (this.mcampos.sucinicio !== this.mcampos.sucfin) {
      this.jasper.parametros.agenciainicio = this.mcampos.resp.sucinicio;
      this.jasper.parametros.agenciafin = this.mcampos.resp.sucfin;
    } else {
      this.jasper.parametros.agenciainicio = this.mcampos.ageinicio;
      this.jasper.parametros.agenciafin = this.mcampos.agefin;
    }
    this.jasper.parametros.cuentainicio = this.mcampos.cuentainicio;
    this.jasper.parametros.cuentafin = this.mcampos.cuentafin;

    this.jasper.parametros.cmodulo = (this.estaVacio(this.mcampos.cmodulo)) ? null : this.mcampos.cmodulo;
    this.jasper.parametros.tipocomprobante = (this.estaVacio(this.mcampos.tipocomprobante)) ? null : this.mcampos.tipocomprobante;

    this.jasper.parametros.fdesde = super.fechaToInteger(this.mcampos.fdesde);
    this.jasper.parametros.fhasta = super.fechaToInteger(this.mcampos.fhasta);
    this.jasper.parametros.particioninicio = parseInt(this.jasper.parametros.fdesde.toString().substring(0, 6), 10);
    this.jasper.parametros.particionfin = parseInt(this.jasper.parametros.fhasta.toString().substring(0, 6), 10);


    this.jasper.generaReporteCore();
  }


}
