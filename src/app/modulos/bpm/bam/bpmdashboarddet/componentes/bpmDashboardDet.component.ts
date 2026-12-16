import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovBpmProcesosComponent } from '../../../lov/bpmprocesos/componentes/lov.bpmProcesos.component';
import { ProcesosFinalizadosComponent } from './_procesosFinalizados.component';
import { ProcesosPendientesComponent } from './_procesosPendientes.component';
import { ProcesosTotalesComponent } from './_procesosTotales.component';
import { TareasNoIniciadasComponent } from './_tareasNoIniciadas.component';
import { TareasVencidasComponent } from './_tareasVencidas.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { ChartModule } from 'primeng/chart';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-bpm-dash-cons',
  templateUrl: 'bpmDashboardDet.html',
  standalone: true,
  imports: [SharedModule, ChartModule, JasperModule, LovBpmProcesosComponent, ProcesosTotalesComponent, ProcesosPendientesComponent,
    ProcesosFinalizadosComponent, TareasVencidasComponent, TareasNoIniciadasComponent]
})
export class BpmDashboardDetComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovBpmProcesosComponent, { static: false })
  lovProcesos: LovBpmProcesosComponent;

  @ViewChild(ProcesosTotalesComponent, { static: true })
  totales: ProcesosTotalesComponent;

  @ViewChild(ProcesosPendientesComponent, { static: true })
  pendientes: ProcesosPendientesComponent;

  @ViewChild(ProcesosFinalizadosComponent, { static: true })
  finalizados: ProcesosFinalizadosComponent;

  @ViewChild(TareasVencidasComponent, { static: true })
  tvencidas: TareasVencidasComponent;

  @ViewChild(TareasNoIniciadasComponent, { static: true })
  tnoiniciadas: TareasNoIniciadasComponent;

  @ViewChild('reptotal', { static: false })
  public jaspertotales: JasperComponent;

  public anio = null;

  public cbaseconocimiento = null;

  public cproceso = null;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'DASHBOARDCONS', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    this.anio = this.anioactual;
    super.init(this.formFiltros);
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
    if (Number(this.anio) === this.anioactual) {
      this.totales.nummes = this.mesactual;
      this.pendientes.nummes = this.mesactual;
      this.finalizados.nummes = this.mesactual;
      this.tvencidas.nummes = this.mesactual;
      this.tnoiniciadas.nummes = this.mesactual;
    } else {
      this.totales.nummes = 12;
      this.pendientes.nummes = 12;
      this.finalizados.nummes = 12;
      this.tvencidas.nummes = 12;
      this.tnoiniciadas.nummes = 12;
    }

    this.rqConsulta.CODIGOCONSULTA = 'BPM-DASHBOARD-CONSOLIDADO';
    this.rqConsulta.anio = this.anio;
    this.rqConsulta.cbaseconocimiento = this.cbaseconocimiento;
    this.rqConsulta.cproceso = this.cproceso;

    super.consultar({ baseurl: environment.ZIMA_PROCESOS_API });
  }

  private fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);

    // totales
    this.totales.crearPieTotalesPorProcesos(resp.TOTALPROCESOSUNIDADNEGOCIO);
    this.totales.crearLineTotalesPorMes(resp.TOTALPROCESOSMES);
    this.totales.crearLineTotalesPorProcesoPorMes(resp.TOTALPROCESOSUNIDADNEGOCIOMES);

    // pendientes
    this.pendientes.crearPiePorProcesos(resp.TOTALPROCESOSPENDIENTESSUNIDADNEGOCIO);
    this.pendientes.crearLinePorMes(resp.TOTALPROCESOSPENDIENTESMES);
    this.pendientes.crearLinePorProcesoPorMes(resp.TOTALPROCESOSPENDIENTESUNIDADNEGOCIOMES);

    // finalizados
    this.finalizados.crearPieTodos(resp.TOTALPROCESOSFINTODOS);
    this.finalizados.crearPieAprobados(resp.TOTALPROCESOSFINAPR);
    this.finalizados.crearPieNegados(resp.TOTALPROCESOSFINANU);

    this.finalizados.crearLinePorMesTodos(resp.TOTALPROCESOSFINTODOSPORMES);
    this.finalizados.crearLinePorMesAprobados(resp.TOTALPROCESOSFINAPRMES);
    this.finalizados.crearLinePorMesNegados(resp.TOTALPROCESOSFINANUMES);

    // tareas vencidas
    this.tvencidas.crearPiePorProcesos(resp.TOTALPROCESOSPENDIENTESSUNIDADNEGOCIO);
    this.tvencidas.crearLinePorMes(resp.TOTALPROCESOSPENDIENTESMES);
    this.tvencidas.crearLinePorProcesoPorMes(resp.TOTALPROCESOSPENDIENTESUNIDADNEGOCIOMES);
    this.tvencidas.crearLinePorUsuario(resp.TOTALTAREASVENCIDASUSUARIO);

    // tareas finalizadas
    this.tnoiniciadas.crearPiePorProcesos(resp.TOTALTAREASNOINICIADASUNIDADNEGOCIO);
    this.tnoiniciadas.crearLinePorMes(resp.TOTALTAREASNOINICIADASMES);
    this.tnoiniciadas.crearLinePorProcesoPorMes(resp.TOTALTAREASNOINICIADASUNIDADNEGOCIOMES);
    this.tnoiniciadas.crearLinePorUsuario(resp.TOTALTAREASNOINICIADASUSUARIO);
  }

  grabar(): void {
    //
  }

  descargarReporteTotal(): void {
    this.jaspertotales.nombreReporteJasper = '20/bam_proc_creados.jasper';
    this.jaspertotales.nombreArchivo = 'PROCESOS_CREADOS_';

    // Agregar parametros
    this.jaspertotales.parametros.anio = this.anio;
    this.jaspertotales.agregarReporte('20/bam_proc_creados_mes.jasper');

    this.jaspertotales.generaReporteCore();
  }

  /**Muestra lov */
  mostrarLovProcesos(): void {
    this.lovProcesos.showDialog();
  }

  /**Retorno de lov. */
  fijarLovProcesosSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.nproceso = reg.registro.nombre;
      this.cbaseconocimiento = reg.registro.pk.cbaseconocimiento;
      this.cproceso = reg.registro.pk.cproceso;
    }
  }

}
