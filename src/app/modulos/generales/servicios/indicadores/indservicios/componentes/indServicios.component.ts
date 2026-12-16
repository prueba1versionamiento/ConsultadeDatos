import { JasperComponent } from '../../../../../../util/componentes/jasper/componentes/jasper.component';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovServiciosComponent } from '../../../lov/servicios/componentes/lov.servicios.component';
import { MensualesComponent } from './_mensuales.component';
import { DiariosComponent } from './_diarios.component';
import { SharedModule } from '../../../../../../util/shared/shared.module';
import { ChartModule } from 'primeng/chart';
import { JasperModule } from '../../../../../../util/componentes/jasper/jasper.module';
@Component({
  selector: 'app-serv-ind-diario',
  templateUrl: 'indServicios.html',
  standalone: true,
  imports: [SharedModule, ChartModule, JasperModule, LovServiciosComponent, MensualesComponent, DiariosComponent],
})
export class IndServiciosComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public anio = null;

  @ViewChild(DiariosComponent, { static: true })
  diarios: DiariosComponent;

  @ViewChild(MensualesComponent, { static: true })
  mensuales: MensualesComponent;

  @ViewChild(LovServiciosComponent, { static: true })
  private lovServicio: LovServiciosComponent;

  @ViewChild('reptotal', { static: false })
  public jaspertotales: JasperComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'INDICADORESSERV', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    this.anio = this.anioactual;
    super.init(this.formFiltros);
    this.mostrarCharToolTips();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    //
  }

  actualizar() {
    //
  }

  eliminar() {
    //
  }

  cancelar() {
    //
  }

  public selectRegistro(registro: any) {
    //
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.diarios.numdia = this.diaactual;
    if (Number(this.anio) === this.anioactual) {
      this.mensuales.nummes = this.mesactual;
    } else {
      // this.diarios.numdia = 7;
      this.mensuales.nummes = 12;
    }
    this.rqConsulta.CODIGOCONSULTA = 'INDICADORESSERVICIO';
    this.rqConsulta.cservicio = this.mfiltros.cservicio;
    super.consultar();
  }

  private fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);

    // diarios
    this.diarios.crearCharIndicadoresDiaExitoMPM(resp.ldiariosexito);
    this.diarios.crearCharIndicadoresDiaNumExito(resp.ldiariosexito);
    this.diarios.crearCharIndicadoresDiaNumFail(resp.ldiariosfail);

    // mensuales
    this.mensuales.crearLineIndicadoresMesExito(resp.lmensualesexito);
    this.mensuales.crearLineIndicadoresMesFail(resp.lmensualesfail);
  }

  grabar(): void {
    //
  }

  mostrarLovServicio(): void {
    this.lovServicio.showDialog();
  }

  fijarLovServicioSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.nservicio = reg.registro.nombre;
      this.mfiltros.cservicio = reg.registro.pk;

      this.consultar();
    }
  }

  descargarReporteTotal(): void {
    this.jaspertotales.nombreReporteJasper = '20/bam_proc_creados.jasper';
    this.jaspertotales.nombreArchivo = 'PROCESOS_CREADOS_';

    // Agregar parametros
    this.jaspertotales.parametros.anio = this.anio;
    this.jaspertotales.agregarReporte('20/bam_proc_creados_mes.jasper');

    this.jaspertotales.generaReporteCore();
  }

}
