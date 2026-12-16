import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-reporte-tramites-negados-riesgo-a',
    templateUrl: 'reporteTramitesNegadosRiesgoA.html',
    standalone: true,
    imports: [SharedModule, JasperModule]
})
export class ReporteTramitesNegadosRiesgoAComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('reptotal', { static: false })
    public jaspertotales: JasperComponent;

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
        const fdesde = this.fechaToInteger(this.mcampos.fdesde);
        const fhasta = this.fechaToInteger(this.mcampos.fhasta);
        this.jaspertotales.nombreReporteJasper = '20/tramitesnegadosriesgoambiental.jasper';
        this.jaspertotales.nombreArchivo = `TRAMITES_NEGADOS_RIESGO_AMBIENTAL_${fdesde}`;

        // Agregar parametros
        this.jaspertotales.parametros.fdesde = fdesde;
        this.jaspertotales.parametros.fhasta = fhasta;
        this.jaspertotales.parametros.tituloreporte = 'REPORTE GLOBAL GESTIÓN FABRICA';
        this.jaspertotales.generaReporteCore();
    }


}
