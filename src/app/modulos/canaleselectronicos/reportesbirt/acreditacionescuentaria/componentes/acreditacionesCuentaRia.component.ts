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
  selector: 'app-acreditaciones-ria',
  templateUrl: 'acreditacionesCuentaRia.html',
  standalone: true,
  imports: [SharedModule, JasperModule]
})
export class AcreditacionesCuentaRiaComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: false }) formFiltros: NgForm;

  @ViewChild('reporte', { static: false })
  public jasper: JasperComponent;

  public lestados: SelectItem[] = [{ label: '...', value: null }];
  public lmeses: SelectItem[] = [{ label: '...', value: null }];
  public minDate: Date = new Date(2000, 1, 1);
  public maxDate: Date = new Date();

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'ACREDITACIONESRIA', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.mcampos.anioSeleccionado = this.maxDate;
    this.consultarCatalogos();
    this.cargaEstados();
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

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const mfiltrosMeses: any = { pk_ccatalogo: 4 };
    const consMeses = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.pk.cdetalle', null, null, mfiltrosMeses);
    consMeses.cantidad = 20;
    this.addConsultaCatalogos('MESES', consMeses, this.lmeses, super.llenaListaCatalogo, 'pk.cdetalle');

    this.ejecutarConsultaCatalogos();
  }

  cargaEstados(): any {
    this.lestados.push({ label: 'TODOS', value: 0 });
    this.lestados.push({ label: 'EXITOSAS', value: 1 });
    this.lestados.push({ label: 'FALLIDAS', value: 2 });
  }

  postQueryCatalogos(resp) {
    if (resp.MESES) {
      this.cargarMeses(resp.MESES);
    }
  }

  cargarMeses(data: any) {
    if (data != null) {
      this.lmeses = data.map(item => ({
        label: item.nombre,
        value: item.pk.cdetalle
      }));
    }
    this.lmeses.unshift({ label: 'TODOS', value: 0 });
  }

  reporteRegistros(): void {
    this.jasper.parametros.codConexion = 'SQL';
    this.jasper.parametros.anio = this.mcampos.anioSeleccionado.getFullYear();
    this.jasper.parametros.mes = Number(this.mcampos.mescdetalle);
    this.jasper.parametros.estado = this.mcampos.estado;
    this.jasper.parametros.nmes = this.lmeses.find(item => item.value == Number(this.mcampos.mescdetalle)).label

    this.jasper.nombreReporteJasper = '45/rac_acreditaciones.jasper';
    this.jasper.nombreArchivo = 'ACREDITACIONES A LA CUENTA RIA';
    this.jasper.generaReporteCore();
  }
}
