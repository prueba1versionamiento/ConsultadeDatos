import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../../util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-obl-saldos',
    templateUrl: 'estructuraRml.html',
    standalone: true,
    imports: [SharedModule, JasperModule],
})
export class EstructuraRmlComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: false }) formFiltros: NgForm;

    @ViewChild('estructurarml', { static: false })
    public estructurarml: JasperComponent;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'REPORTEESTRUCTURARML', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
        this.mcampos.fproceso = this.fechaactual;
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
        // No tiene grabar.
    }

    public postCommit(resp: any) {

    }

    descargarReporteRml(): void {
        this.estructurarml.nombreReporteJasper = '10/detalleestructurarml.jasper';
        this.estructurarml.nombreArchivo = 'REPORTE-ESTRUCTURA-RML';
        this.estructurarml.parametros.fproceso = super.fechaToInteger(this.mcampos.fproceso);

        this.estructurarml.generaReporteCore();
    }

}
