import { Component, OnInit, ViewChild } from '@angular/core';
import { NgForm } from '@angular/forms';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { SelectItem } from 'primeng/api';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../../util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-reporte-dpfvigente',
  templateUrl: 'reportedpfvigentes.html',
  standalone: true,
  imports: [SharedModule, CommonModule, LovPersonasComponent, JasperModule],
})
export class ReporteDpfVigentesComponent extends BaseComponent implements OnInit {
  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;

  @ViewChild('ReporteDpfVigente', { static: false })
  public reporteDpfVigente: JasperComponent;
  fproceso: Date;

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];
  public lagenciastotal: SelectItem[] = [{ label: '...', value: null }];
  public lagencias: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'DPFVIGENTE', false, false);
    this.componentehijo = this;
  }

  ngOnInit(): void {
    super.init(this.formFiltros);
    this.consultarCatalogos();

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

    const mfiltroparametrosReporteTodo = {};
    mfiltroparametrosReporteTodo['pk.codigo'] = 'REPORTEPERMITIRTODO';
    const consultaParamReporteTodo = super.crearConsulta('TplaParametros', 'N', 't.pk', mfiltroparametrosReporteTodo, null);
    this.addConsultaPorAlias('REPORTEPERMITIRTODO', consultaParamReporteTodo);

    const mfiltroparametrosReporteAgencia = {};
    mfiltroparametrosReporteAgencia['pk.codigo'] = 'REPORTEPERMITIRAGENCIA';
    const consultaParamReporteAgencia = super.crearConsulta('TplaParametros', 'N', 't.pk', mfiltroparametrosReporteAgencia, null);
    this.addConsultaPorAlias('REPORTEPERMITIRAGENCIA', consultaParamReporteAgencia);
    super.consultar();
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
  }

  selectAll($event) {
    if ($event.checked) {
      this.mcampos.isagenciaall = true;
    } else this.mcampos.isagenciaall = false;
  }

  public descargarReporteVigente() {
    if (!this.mcampos.sucinicio && !this.mcampos.issucursalall) {
      super.mostrarMensajeError("Se nececita elegir una sucursal o todas".toUpperCase());
      return;
    }

    if ((this.mcampos.cpersona === undefined || this.mcampos.cpersona === null) && !this.mcampos.issupersona) {
      super.mostrarMensajeError("Se nececita elegir una persona o todos".toUpperCase());
      return;
    }

    this.reporteDpfVigente.nombreReporteJasper = '6/dpfvigente_ar.jasper';
    this.reporteDpfVigente.nombreArchivo = 'DPF_VIGENTE';
    if (this.mcampos.isagenciaall) {
      this.reporteDpfVigente.parametros.cagenciaope = 0;
    } else {
      this.reporteDpfVigente.parametros.cagenciaope = this.mcampos.ageinicio;
    }

    if (this.mcampos.issucursalall) {
      this.reporteDpfVigente.parametros.csucursalope = 0;
    } else {
      this.reporteDpfVigente.parametros.csucursalope = this.mcampos.sucinicio;
    }

    if (this.mcampos.issupersona) {
      this.reporteDpfVigente.parametros.identificacion = '0';
    } else {
      this.reporteDpfVigente.parametros.identificacion = this.mcampos.identificacion;
    }
    this.reporteDpfVigente.parametros.fproceso = this.fechaToInteger(this.fproceso).toString();
    this.reporteDpfVigente.generaReporteCore();

  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  mostrarLovPersona() {
    this.lovPersonas.showDialog();

  }
  fijarLovPersonaSelec(param: any) {
    this.mcampos.cpersona = param.registro.cpersona;
    this.mcampos.npersona = param.registro.nombre;
    this.mcampos.identificacion = param.registro.identificacion;
  }
  conversionMesString(mes: number): string {
    return mes.toString().length == 1 ? '0' + mes.toString() : mes.toString();
  }

}
