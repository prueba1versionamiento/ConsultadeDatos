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
  selector: 'app-SALDOSCONTABLES-general',
  templateUrl: 'saldosContablesMayor.html',
  standalone: true,
  imports: [SharedModule, JasperModule],
})
export class SaldosContablesMayorComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(JasperComponent, { static: false })
  public jasper: JasperComponent;

  public lnivel: SelectItem[] = [{ label: '...', value: null }];

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];


  private uetiqueta = null;

  private umonto = null;



  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'saldosContablesMayor', false, false);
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
  }

  public postCommit(resp: any) {
    this.limpiarMensajes();

    this.uetiqueta = resp.uetiqueta;
    this.umonto = parseFloat(resp.umonto).toFixed(2);

  }

  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();

    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
    consultaSucursal.cantidad = 50;
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, this.llenarSucursal, null, this.componentehijo);

    const consultaNivel = super.crearConsulta('TconNivel', 'Y', 't.nombre', {}, {});
    consultaNivel.cantidad = 50;
    this.addConsultaCatalogos('NIVEL', consultaNivel, this.lnivel, this.llenarNivel, null, this.componentehijo);
    this.ejecutarConsultaCatalogos();
  }

  public llenarSucursal(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
    componente.llenaListaCatalogo(pLista, pListaResp, 'pk.csucursal', false, componente);
    componente.mcampos.csucursalbalance = 1;
  }

  public llenarNivel(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
    componente.llenaListaCatalogo(pLista, pListaResp, 'pk.cnivel', false, componente);
    componente.mcampos.cnivel = 1;
  }

  public cambiarfecha() {
    const f = this.mcampos.fcontable;
    const dia = f.getDate();
    const mes = f.getMonth() + 1;
    const fecha: string = '' + dia + mes;
  }


  public descargarReporte(): void {
    this.jasper.nombreReporteJasper = '10/cuentasbancossaldos.jasper';
    this.jasper.nombreArchivo = 'SALDOS-BANCOS-SUCURSALES';
    this.jasper.parametros.fecha = super.fechaToInteger(this.mcampos.fcontable);
    this.jasper.generaReporteCore();

  }

}
