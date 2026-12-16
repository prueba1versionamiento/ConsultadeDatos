import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';

@Component({
    selector: 'app-licitudfondos',
    templateUrl: 'LicitudFondosAgencias.html',
    standalone: false
})
export class LicitudFondosAgenciasComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('vista', { static: false })
    public jasper: JasperComponent;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'LICITUDFONDOSAGENCIAS', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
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
        this.jasper.encerar();
        this.jasper.nombreReporteJasper = '5/licitudfondosagencias.jasper';
        this.jasper.nombreArchivo = 'REPORTE LICITUD DE FONDOS';
        this.jasper.parametros.csucursalope = this.appService.dtoServicios.mradicacion.csucursal;
        this.jasper.parametros.cagenciaope = this.appService.dtoServicios.mradicacion.cagencia;
        this.jasper.parametros.fechainicio = this.fechaToInteger(this.mfiltros.finicio);
        this.jasper.parametros.fechafin = this.fechaToInteger(this.mfiltros.ffin);
        this.jasper.generaReporteCore();
    }
}
