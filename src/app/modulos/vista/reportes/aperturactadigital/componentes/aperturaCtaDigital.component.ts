import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { AfterViewInit } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';


@Component({
    selector: 'app-apertura-cta-digital',
    templateUrl: 'aperturaCtaDigital.html',
    standalone: true,
    imports: [SharedModule, JasperModule]
})
export class AperturaCtaDigitalComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('vista', { static: false })
    public jasper: JasperComponent;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'APERTURACTADIGITAL', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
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
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
    }

    public postCommit(resp: any) {
    }

    public descargarReporte(): void {
        const finicio = this.fechaToInteger(this.mfiltros.finicio);
        const ffin = this.fechaToInteger(this.mfiltros.ffin);
        const anioInicio = Math.floor(finicio / 10000);

        if (anioInicio < 2026) {
            this.jasper.nombreReporteJasper = '5/aperturactadigitales.jasper';
        } else {
            this.jasper.nombreReporteJasper = '5/repapuerturacuentadigital.jasper';
        }

        this.jasper.nombreArchivo = 'REPORTE_APERTURA_CTA_DIGITALES';
        this.jasper.parametros.finicio = finicio;
        this.jasper.parametros.ffin = ffin;

        this.jasper.generaReporteCore();
    }
}
