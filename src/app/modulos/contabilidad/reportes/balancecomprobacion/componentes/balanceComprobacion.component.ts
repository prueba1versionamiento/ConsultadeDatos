import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../../util/componentes/jasper/jasper.module';
@Component({
  selector: 'app-balance-comprobacion',
  templateUrl: 'balanceComprobacion.html',
  standalone: true,
  imports: [SharedModule, JasperModule]
})
export class BalanceComprobacionComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('repconsolidado', { static: false })
  public repconsolidado: JasperComponent;

  @ViewChild('repsucursal', { static: false })
  public repsucursal: JasperComponent;

  private consolidado = true;

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'BALANCECOMPROBACION', false, false);
    this.componentehijo = this;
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
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = [];
    this.rqMantenimiento.fejecucion = super.fechaToInteger(this.mcampos.fdesde);
    super.grabar();
  }

  public postCommit(resp: any) {
    if (resp.cod === 'OK') {
      this.limpiarMensajes();
      if (this.consolidado) {
        this.reporteConsolidado();
      } else {
        this.reporteSucursal();
      }
    }
  }

  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();

    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
    consultaSucursal.cantidad = 50;
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, this.llenarSucursal, 'pk.csucursal', this.componentehijo, true);

    this.ejecutarConsultaCatalogos();
  }

  public llenarSucursal(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
    componente.llenaListaCatalogo(pLista, pListaResp, 'pk.csucursal', agregaRegistroVacio, componente);
  }

  descargarReporteConsolidado(): void {
    this.consolidado = true;
    this.grabar();
  }

  descargarReporteSucursal(): void {
    this.consolidado = false;
    this.grabar();
  }

  private reporteConsolidado() {
    this.repconsolidado.nombreReporteJasper = '10/balancecomprobacion.jasper';
    this.repconsolidado.nombreArchivo = 'BALANCE-COMPROBACION';

    // Agregar parametros
    this.repconsolidado.parametros.fdesde = super.fechaToInteger(this.mcampos.fdesde);
    this.repconsolidado.parametros.fhasta = super.fechaToInteger(this.mcampos.fhasta);
    this.repconsolidado.parametros.particioninicio = parseInt(this.repconsolidado.parametros.fdesde.toString().substring(0, 6), 10);
    this.repconsolidado.parametros.particionfin = parseInt(this.repconsolidado.parametros.fhasta.toString().substring(0, 6), 10);

    this.repconsolidado.generaReporteCore();
  }

  private reporteSucursal() {
    this.repsucursal.nombreReporteJasper = '10/balancecomprobacionSucursal.jasper';
    this.repsucursal.nombreArchivo = 'BALANCE-COMPROBACION-SUCURSAL';

    // Agregar parametros
    this.repsucursal.parametros.fdesde = super.fechaToInteger(this.mcampos.fdesde);
    this.repsucursal.parametros.fhasta = super.fechaToInteger(this.mcampos.fhasta);
    this.repsucursal.parametros.particioninicio = parseInt(this.repsucursal.parametros.fdesde.toString().substring(0, 6), 10);
    this.repsucursal.parametros.particionfin = parseInt(this.repsucursal.parametros.fhasta.toString().substring(0, 6), 10);
    this.repsucursal.parametros.csucursalbalance = this.mcampos.csucursalbalance;

    this.repsucursal.generaReporteCore();
  }

}
