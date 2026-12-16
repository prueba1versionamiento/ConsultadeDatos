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
  selector: 'app-libro-diario-comprobante',
  templateUrl: 'libroDiarioComprobante.html',
  standalone: true,
  imports: [SharedModule, JasperModule],
})
export class LibroDiarioComprobanteComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(JasperComponent, { static: false })
  public jasper: JasperComponent;

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];
  public lagenciastotal: any = [];
  public lagencias: SelectItem[] = [{ label: '...', value: null }];
  public lovcuentainicio = true;
  public todasLasSucursales = false;

  //Se deja por defecto los tipos de comprobante debido a que en la base no tiene catalogo solo es un booleano.
  // 1, Indica que el comprobante es generado automaticamente, 0 el ingreso del comprobante es manual
  tiposComprobante: any = [
    { label: 'TODOS', value: 2 },
    { label: 'AUTOMATICO', value: 1 },
    { label: 'MANUAL', value: 0 }
  ];

  //Se agrega variables para el control del rango entre las fechas desde y hasta
  fechaDesdeMin: Date | null = null;
  fechaDesdeMax: Date | null = null;
  fechaHastaMin: Date | null = null;
  fechaHastaMax: Date | null = null;

  //Fecha por defecto para el rango de fechas
  fechaPorDefecto: Date = new Date();

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'LIBRODIARIOCOMPROBANTE', false, false);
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
    //this.mcampos.sucfin = resp.sucfin;
    this.mcampos.ageinicio = resp.ageinicio;
    this.mcampos.agefin = resp.agefin;
    this.mcampos.cuentainicio = resp.cuentainicio;
    this.mcampos.cuentafin = resp.cuentafin;
    this.mcampos.automatico = 2;
    this.fijarListaAgencias(this.mcampos.sucinicio);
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


  // Valida si la sucursal inicio y sucursal fin son iguales.
  public isMismaSucursal(): boolean {
    if (this.mcampos.sucinicio === this.mcampos.sucfin) {
      return true;
    }
    return false;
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
    this.jasper.nombreReporteJasper = '10/librodiarioPorComprobante.jasper';
    this.jasper.nombreArchivo = 'LIBRO-DIARIO-COMPROBANTES';

    // Agregar parametros
    this.jasper.parametros.sucursalinicio = this.mcampos.sucinicio;
    //this.jasper.parametros.sucursalfin = this.mcampos.sucfin;
    // if (this.mcampos.sucinicio !== this.mcampos.sucfin) {
    //   this.jasper.parametros.agenciainicio = this.mcampos.resp.sucinicio;
    //   this.jasper.parametros.agenciafin = this.mcampos.resp.sucfin;
    // } else {
    this.jasper.parametros.agenciainicio = this.mcampos.ageinicio;
    this.jasper.parametros.agenciafin = this.mcampos.agefin;
    // }

    this.jasper.parametros.fdesde = super.fechaToInteger(this.mcampos.fdesde);
    this.jasper.parametros.fhasta = super.fechaToInteger(this.mcampos.fhasta);
    this.jasper.parametros.particioninicio = parseInt(this.jasper.parametros.fdesde.toString().substring(0, 6), 10);
    this.jasper.parametros.particionfin = parseInt(this.jasper.parametros.fhasta.toString().substring(0, 6), 10);

    if (!this.estaVacio(this.mcampos.automatico) && this.mcampos.automatico !== 2) {
      this.jasper.parametros.tipocomprobante = this.mcampos.automatico;
    }

    this.jasper.generaReporteCore();
  }

  validacionRangosFecha() {
    const fdesde = this.mcampos?.fdesde;
    const fhasta = this.mcampos?.fhasta;

    if (fdesde) {
      const startDate = fdesde;
      this.fechaPorDefecto = startDate;
      const startOfMonth = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
      const endOfMonth = new Date(startDate.getFullYear(), startDate.getMonth() + 1, 0);

      // Si hay una "Fecha Hasta", establecer como máximo de "Fecha Desde" esa fecha, si no, fin de mes
      this.fechaDesdeMax = fhasta ? fhasta : endOfMonth;
      this.fechaHastaMax = endOfMonth;

      this.fechaDesdeMin = startOfMonth;  // Primer día del mes de "Fecha Desde"
      this.fechaHastaMin = startDate;     // La mínima fecha "Hasta" es la fecha "Desde" seleccionada
    }

    if (fhasta) {
      const endDate = fhasta;
      this.fechaPorDefecto = endDate;
      const startOfMonth = new Date(endDate.getFullYear(), endDate.getMonth(), 1);
      const endOfMonth = new Date(endDate.getFullYear(), endDate.getMonth() + 1, 0);

      // Si hay una "Fecha Desde", usarla como mínimo de "Fecha Hasta"
      this.fechaHastaMin = fdesde ? fdesde : startOfMonth;
      this.fechaHastaMax = endOfMonth;

      // Si no hay "Fecha Desde", establecer "Fecha Desde" como primer día del mes de "Fecha Hasta"
      if (!fdesde) {
        this.fechaDesdeMin = startOfMonth;
        this.fechaDesdeMax = endDate;
      }
    }
  }

  cambiosRangoFecha(event: Date) {
    this.fechaPorDefecto = new Date();
    //Si el campos event es null, singifica que se limpio el campo de fecha o que esta ingresando una fecha mala, por ende se debe limpiar las variables
    //Pero tambien se debe considerar de que solo y cuando la fecha iniciar y la fecha final sean null, se debe limpiar las variables
    if (this.estaVacio(event) && this.estaVacio(this.mcampos?.fhasta) && this.estaVacio(this.mcampos?.fdesde)) {
      this.fechaDesdeMin = null;
      this.fechaDesdeMax = null;
      this.fechaHastaMin = null;
      this.fechaHastaMax = null;
      return;
    }

    this.validacionRangosFecha();

  }

}
