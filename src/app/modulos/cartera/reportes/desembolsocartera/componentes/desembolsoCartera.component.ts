import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-desembolso-cartera',
  templateUrl: 'desembolsoCartera.html',
  standalone: true,
  imports: [SharedModule, JasperModule],
})
export class DesembolsoCarteraComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(JasperComponent, { static: false })
  public jasper: JasperComponent;

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];
  public lsucursales2: SelectItem[] = [{ label: '...', value: null }];
  public lSucursalesOriginal: SelectItem[] = [];
  public lSucursales2Original: SelectItem[] = [];
  public lagenciastotal: any = [];
  public lagencias: SelectItem[] = [{ label: '...', value: null }];
  public todasLasSucursales = true;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'DESEMBOLSOCARTERA', false, false);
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
    this.mcampos.sucfin = resp.sucfin;
    this.mcampos.ageinicio = resp.ageinicio;
    this.mcampos.agefin = resp.agefin;

    this.ordenar();
    this.llenarSucursales2();
    this.cambiarTodas();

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

      this.cambiarTodas();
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

    this.hasta();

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
    this.jasper.nombreReporteJasper = '7/desembolso.jasper';
    this.jasper.nombreArchivo = 'DESEMBOLSO-CARTERA';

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

    this.jasper.parametros.fdesde = super.fechaToInteger(this.mcampos.fdesde);
    this.jasper.parametros.fhasta = super.fechaToInteger(this.mcampos.fhasta);

    this.jasper.generaReporteCore();
  }

  ordenar(): void {
    this.lsucursales.sort((obj1, obj2) => obj1.value - obj2.value);
  }

  llenarSucursales2(): void {
    this.lsucursales.forEach(a => {
      this.lsucursales2.push({ label: a.label, value: a.value });
      this.lSucursalesOriginal.push({ label: a.label, value: a.value });
      this.lSucursales2Original.push({ label: a.label, value: a.value });
    });
  }

  hasta(): void {

    while (this.lsucursales2.length > 0) {
      this.lsucursales2.pop();
    }

    this.lsucursales.forEach((a, i) => {
      if (Number(a.value) >= Number(this.mcampos.sucinicio)) {
        this.lsucursales2.push({ label: a.label, value: a.value });
      }
    });

  }

  cambiarTodas(): void {

    this.lsucursales.forEach((a, i) => {
      if (Number(a.value) === Number(this.mcampos.sucinicio)) {
        this.lsucursales[i].label = 'TODAS';
        return;
      }
    });

    while (this.lsucursales2.length > 0) {
      this.lsucursales2.pop();
    }

    this.lSucursales2Original.forEach(a => {
      this.lsucursales2.push({ label: a.label, value: a.value });
    }
    );

    this.lsucursales2.forEach((a, j) => {
      if (Number(a.value) === Number(this.mcampos.sucfin)) {
        this.lsucursales2[j].label = 'TODAS';
        return;
      }
    });
  }

  estadoTodas(): void {

    this.lsucursales.forEach((a, i) => {
      if (Number(a.value) === Number(this.mcampos.sucinicio)) {
        console.log(i);
        if (this.lsucursales[i].label === 'TODAS') {
          this.lsucursales[i].label = this.lSucursalesOriginal[i].label;
        }
        return;
      }
    });

    this.lsucursales2.forEach((a, j) => {
      if (Number(a.value) === Number(this.mcampos.sucfin)) {
        if (this.lsucursales2[j].label === 'TODAS') {
          this.lsucursales2[j].label = this.lSucursales2Original[j].label;
        }
        return;
      }
    });
  }

}
