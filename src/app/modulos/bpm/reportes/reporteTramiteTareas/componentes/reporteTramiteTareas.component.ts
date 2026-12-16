import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-reporte-tramite-tareas',
    templateUrl: 'reporteTramiteTareas.html',
    standalone: true,
    imports: [SharedModule, JasperModule]
})
export class ReporteTramiteTareasComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('reptotal', { static: false })
    public jaspertotales: JasperComponent;

    @ViewChild('jasperdetalle', { static: false })
    public jasperdetalle: JasperComponent;

    @ViewChild('jasperaprobadosnegados', { static: false })
    public jasperaprobadosnegados: JasperComponent;

    @ViewChild('jasperreprocesos', { static: false })
    public jasperreprocesos: JasperComponent;

    actualFecha: Date = new Date();

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'DASHBOARDCONS', false);
        this.componentehijo = this;
    }

    ngOnInit() {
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
    }

    private fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);

    }

    grabar(): void {
        //
    }


    descargarReporteTotal(): void {
        const fdesde = this.fechaToString(this.mcampos.fdesde);
        const fhasta = this.fechaToString(this.mcampos.fhasta);
        this.jaspertotales.nombreReporteJasper = '20/tramitetareas.jasper';
        this.jaspertotales.nombreArchivo = `TAREAS_PROCESO_${fdesde}`;

        // Agregar parametros
        this.jaspertotales.parametros.fdesde = fdesde;
        this.jaspertotales.parametros.fhasta = fhasta;
        this.jaspertotales.parametros.tituloreporte = 'REPORTE GLOBAL GESTIÓN FABRICA';
        this.jaspertotales.generaReporteCore();
    }




    descargarReporteDetalle(): void {

        const fdesde = this.fechaToString(this.mcampos.fdesde);
        const fhasta = this.fechaToString(this.mcampos.fhasta);
        this.jasperdetalle.nombreReporteJasper = '20/tramitetareasdetalle.jasper';
        this.jasperdetalle.nombreArchivo = `TAREAS_DETALLE_PROCESO_${fdesde}`;

        // Agregar parametros

        this.jasperdetalle.parametros.fdesde = fdesde;
        this.jasperdetalle.parametros.fhasta = fhasta;
        this.jasperdetalle.parametros.ntramite = this.mcampos.ntramite;
        this.jasperdetalle.parametros.tituloreporte = 'REPORTE GLOBAL GESTIÓN FABRICA';
        this.jasperdetalle.generaReporteCore();
    }

    descargarReporteAprobadosNegados(): void {

        const fdesde = this.fechaToInteger(this.mcampos.fdesde);
        const fhasta = this.fechaToInteger(this.mcampos.fhasta);
        this.jasperaprobadosnegados.nombreReporteJasper = '20/tramitesaprobadosnegados.jasper';
        this.jasperaprobadosnegados.nombreArchivo = `TRAMITES_APROBADOS_NEGADOS_${fdesde}`;

        // Agregar parametros

        this.jasperaprobadosnegados.parametros.fdesde = fdesde;
        this.jasperaprobadosnegados.parametros.fhasta = fhasta;
        this.jasperaprobadosnegados.parametros.tituloreporte = 'REPORTE GLOBAL GESTIÓN FABRICA';
        this.jasperaprobadosnegados.generaReporteCore();
    }

    descargarReporteReprocesos(): void {

        const fdesde = this.fechaToInteger(this.mcampos.fdesde);
        const fhasta = this.fechaToInteger(this.mcampos.fhasta);
        this.jasperreprocesos.nombreReporteJasper = '20/tramitesreprocesos.jasper';
        this.jasperreprocesos.nombreArchivo = `TRAMITES_REPROCESOS_${fdesde}`;

        // Agregar parametros

        this.jasperreprocesos.parametros.fdesde = fdesde;
        this.jasperreprocesos.parametros.fhasta = fhasta;
        this.jasperreprocesos.parametros.tituloreporte = 'REPORTE GLOBAL GESTIÓN FABRICA';
        this.jasperreprocesos.generaReporteCore();
    }

}
