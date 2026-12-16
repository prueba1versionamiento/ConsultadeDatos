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
  selector: 'app-balance-general',
  templateUrl: 'balanceGeneral.html',
  standalone: true,
  imports: [SharedModule, JasperModule],
})
export class BalanceGeneralComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(JasperComponent, { static: false })
  public jasper: JasperComponent;

  public lnivel: SelectItem[] = [{ label: '...', value: null }];

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];

  public balanceporsucursal = false;

  private uetiqueta = null;

  private umonto = null;

  public esfinanio = false;

  public saldoCierreEjercicio = false;


  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'BALANCEGENERAL', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();
    if (this.tran === 507 || this.tran === 511 || this.tran === 516) {
      this.balanceporsucursal = true;
    }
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
    this.rqMantenimiento.fejecucion = super.fechaToInteger(this.mcampos.fcontable);
    if (this.balanceporsucursal) {
      this.rqMantenimiento.csucursalbalance = this.mcampos.csucursalbalance;
    }
    if (!this.esfinanio) {
      this.saldoCierreEjercicio = false;
    }
    this.rqMantenimiento.saldoCierreEjercicio = this.saldoCierreEjercicio;
    super.grabar();
  }

  public postCommit(resp: any) {
    this.limpiarMensajes();

    this.uetiqueta = resp.uetiqueta;
    this.umonto = parseFloat(resp.umonto).toFixed(2);

    if (resp.cod === 'OK') {
      this.generarReporte();
    }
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
    if (fecha === '3112') {
      this.esfinanio = true;
      return;
    }
    this.esfinanio = false;
    this.saldoCierreEjercicio = false;
  }


  public descargarReporte(): void {
    // Rollup de saldos y llena la tabla tconsaldosusuario.
    // En post commit llama a generar el reporte.
    this.grabar();
  }

  private generarReporte() {
    let nombre = '';

    if (this.balanceporsucursal) {
      if (this.tran === 507) {
        nombre = 'BALANCE-GENERAL-SEPS-POR-SUCURSAL';
        this.jasper.nombreReporteJasper = '10/balanceSucursal.jasper';
      }
      if (this.tran === 511) {
        nombre = 'BALANCE-GENERAL-INTERNO-POR-SUCURSAL';
        this.jasper.nombreReporteJasper = '10/balanceInternoSucursal.jasper';
      }
      if (this.tran === 516) {
        nombre = 'ESTADO-DE-RESULTADOS-POR-SUCURSAL';
        this.jasper.nombreReporteJasper = '10/estadoResultadosSucursal.jasper';
      }
      this.jasper.parametros.csucursalbalance = this.mcampos.csucursalbalance;
      this.jasper.nombreArchivo = nombre + super.fechaToInteger(this.mcampos.fcontable).toString();
    } else if (this.tran === 515) {
      nombre = 'ESTADO-DE-RESULTADOS';
      this.jasper.nombreReporteJasper = '10/estadoResultados.jasper';
    } else {
      if (this.tran === 508) {
        nombre = 'BALANCE-GENERAL-SEPS';
        this.jasper.nombreReporteJasper = '10/balance.jasper';
      } else {
        nombre = 'BALANCE-GENERAL-INTERNO';
        this.jasper.nombreReporteJasper = '10/balanceInterno.jasper';
      }
      this.jasper.nombreArchivo = nombre + '-' + super.fechaToInteger(this.mcampos.fcontable).toString();
    }


    // Agregar parametros
    this.jasper.parametros.fbalance = super.fechaToInteger(this.mcampos.fcontable);
    this.jasper.parametros.cnivel = this.mcampos.cnivel;
    this.jasper.parametros.cusuario = this.appService.dtoServicios.mradicacion.cusuario;
    this.jasper.parametros.uetiqueta = this.uetiqueta;
    this.jasper.parametros.umonto = this.umonto;
    this.jasper.generaReporteCore();
  }

}
