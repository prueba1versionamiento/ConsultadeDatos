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
  selector: 'app-transferencias-oficina',
  templateUrl: 'transferenciasOficina.html',
  standalone: true,
  imports: [SharedModule, JasperModule]
})
export class TransferenciasOficinaComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: false }) formFiltros: NgForm;

  @ViewChild('reporte', { static: false })
  public jasper: JasperComponent;

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];
  public lagenciastotal: SelectItem[] = [{ label: '...', value: null }];
  public lagencias: SelectItem[] = [{ label: '...', value: null }];
  public ltipos: SelectItem[] = [{ label: '...', value: null }];
  public todasLasSucursales = true;
  public permitirTodo = true;
  public maxDateValue: Date = new Date();

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'TRANSFERENCIASOFICINA', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.maxDateValue = this.fechaactual;
    this.consultarCatalogos();
    this.ltipos.push({ label: 'INTERNAS', value: 32 });
    this.ltipos.push({ label: 'EXTERNAS', value: 24 });
    this.ltipos.push({ label: 'TODOS', value: 0 });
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

  consultar() {

  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  public postQuery(resp: any) {

  }

  grabar(): void {
    // No tiene grabar.
  }

  public postCommit(resp: any) {
  }


  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();

    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
    consultaSucursal.cantidad = 50;
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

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
    if (this.mcampos.sucinicio != undefined && this.mcampos.sucinicio != null)
      this.mcampos.ageinicio = 1;
    else
      this.mcampos.ageinicio = null;
    this.lagencias.push({ label: '...', value: null });
    for (const i in this.lagenciastotal) {
      if (this.lagenciastotal.hasOwnProperty(i)) {
        const reg: any = this.lagenciastotal[i];
        if (reg !== undefined && reg.value !== null && reg.pk.csucursal === Number(csucursal)) {
          this.lagencias.push({ label: reg.nombre, value: reg.pk.cagencia });
        }
      }
    }
    this.consultar();
  }

  private obtenerNombresucursal(csucursal: number): string {
    let nombresucursal = "";
    this.lsucursales.forEach(sucursal => {
      if (sucursal.value == csucursal) {
        nombresucursal = sucursal.label;
      }
    });
    return nombresucursal;
  }
  public actualizarTodasSucursales() {
    this.mcampos.sucinicio = null;
    this.mcampos.ageinicio = null;
  }

  actualizarmaxDateValue() {
    const factualint = this.fechaToInteger(this.fechaactual);

    if (this.mcampos.fdesde) {
      const anio = this.mcampos.fdesde.getFullYear();
      const mes = this.mcampos.fdesde.getMonth() + 1;

      // Día 0 del siguiente mes = último día del mes actual
      this.maxDateValue = new Date(anio, mes, 0);
      const maxDateValueInt = this.fechaToInteger(this.maxDateValue);

      if (factualint <= maxDateValueInt) {
        this.mcampos.fhasta = this.fechaactual;
      } else {
        this.mcampos.fhasta = this.maxDateValue;
      }
    }
  }

  reporteRegistros(): void {
    this.jasper.parametros.codConexion = 'SQL';

    if (!this.todasLasSucursales) {
      if (this.mcampos.sucinicio != undefined && this.mcampos.sucinicio != null) {
        this.jasper.parametros.csucursalope = this.mcampos.sucinicio;
        this.jasper.parametros.nsucursalope = this.obtenerNombresucursal(this.mcampos.sucinicio);
      } else {
        this.jasper.parametros.csucursalope = 0;
      }
      if (this.mcampos.ageinicio != undefined && this.mcampos.ageinicio != null) {
        this.jasper.parametros.cagenciaope = this.mcampos.ageinicio;
      } else {
        this.jasper.parametros.cagenciaope = 0;
      }
    } else {
      this.jasper.parametros.csucursalope = 0;
      this.jasper.parametros.cagenciaope = 0;
    }

    this.jasper.parametros.tipo = this.mcampos.idTipo;
    this.jasper.parametros.fdesde = this.fechaToInteger(this.mcampos.fdesde);
    this.jasper.parametros.fhasta = this.fechaToInteger(this.mcampos.fhasta);

    this.jasper.nombreReporteJasper = '45/hb_transferenciasoficina.jasper';
    this.jasper.nombreArchivo = 'TRANSFERENCIAS EN OFICINAS';
    this.jasper.generaReporteCore();
  }
}