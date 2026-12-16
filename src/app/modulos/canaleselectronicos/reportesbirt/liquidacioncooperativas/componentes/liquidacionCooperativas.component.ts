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
  selector: 'app-liquidacion-coop',
  templateUrl: 'liquidacionCooperativas.html',
  standalone: true,
  imports: [SharedModule, JasperModule]
})
export class LiquidacionCooperativasComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: false }) formFiltros: NgForm;

  @ViewChild('reporte', { static: false })
  public jasper: JasperComponent;

  public lEntidadFinanciera: SelectItem[] = [{ label: '...', value: null }];
  public lconvenios: SelectItem[] = [{ label: '...', value: null }];
  public lestados: SelectItem[] = [{ label: '...', value: null }];
  public ltodosconvenios: any[] = [];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'LIQUIDACIONCOOP', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultar();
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
    this.rqConsulta.CODIGOCONSULTA = 'ENTIDADES-LDC-OCTUPUS';
    super.consultar();
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  public postQuery(resp: any) {
    if (resp && resp.ENTIDADESLDC) {
      this.cargaEntidades(resp.ENTIDADESLDC);
    }

    if (resp && resp.CONVENIOSLDC) {
      this.cargaConvenios(resp.CONVENIOSLDC);
    }

    if (resp && resp.ESTADOSLDC) {
      this.cargaEstados(resp.ESTADOSLDC);
    }
  }

  grabar(): void {
    // No tiene grabar.
  }

  public postCommit(resp: any) {
  }

  cargaEntidades(data: any) {
    if (data) {
      this.lEntidadFinanciera = data.map(item => ({
        label: item.razonsocial,
        value: item.id
      }));
    }
    this.lEntidadFinanciera.unshift({ label: 'TODOS', value: 0 });
  }

  cargaConvenios(data: any) {
    this.lconvenios.push({ label: 'TODOS', value: 0 });
    if (data) {
      this.ltodosconvenios = data;
    }
  }

  filtroConvenios(idEntidad: any) {
    this.lconvenios = [{ label: "...", value: null }];
    this.mcampos.idConvenio = null;

    if (idEntidad != null && idEntidad != undefined) {
      if (idEntidad === 0) {
        this.lconvenios = this.ltodosconvenios.map((item) => ({
          label: this.fechaToString(item["finicio"]) + " - " + this.fechaToString(item["ffin"]),
          value: item["id"],
        }))
      }
      else {
        this.lconvenios = this.ltodosconvenios
          .filter((item) => idEntidad === item["identidadfinanciera"])
          .map((item) => ({
            label: this.fechaToString(item["finicio"]) + " - " + this.fechaToString(item["ffin"]),
            value: item["id"],
          }))
      }
      this.lconvenios.unshift({ label: 'TODOS', value: 0 });
    } else {
      this.mcampos.idEntidad = null;
    }
  }

  setearFiltroEstado() {
    this.mcampos.idEstado = null;
  }

  cargaEstados(data: any) {
    if (data) {
      this.lestados = data.map(item => ({
        label: item.descripcion,
        value: item.id
      }));
    }
    this.lestados.unshift({ label: 'TODOS', value: -1 });
  }

  reporteRegistros(): void {
    this.jasper.parametros.codConexion = 'SQL';
    this.jasper.parametros.Entidad = this.mcampos.idEntidad;
    this.jasper.parametros.Convenio = this.mcampos.idConvenio;
    this.jasper.parametros.Estado = this.mcampos.idEstado;
    this.jasper.parametros.nomEntidad = this.lEntidadFinanciera.find(item => item.value == this.mcampos.idEntidad).label;
    this.jasper.parametros.nomConvenio = this.lconvenios.find(item => item.value == this.mcampos.idConvenio).label;
    this.jasper.parametros.nomEstado = this.lestados.find(item => item.value == this.mcampos.idEstado).label;

    this.jasper.nombreReporteJasper = '45/ldc_liquidaciondecooperativas.jasper';
    this.jasper.nombreArchivo = 'LIQUIDACION DE COOPERATIVAS';
    this.jasper.generaReporteCore();
  }
}
