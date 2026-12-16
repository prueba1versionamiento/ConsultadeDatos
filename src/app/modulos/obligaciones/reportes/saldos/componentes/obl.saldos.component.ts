import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-obl-saldos',
    templateUrl: 'obl.saldos.html',
    standalone: true,
    imports: [SharedModule, JasperModule]
})
export class OblSaldosComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: false }) formFiltros: NgForm;

    @ViewChild('saldosmaduracion', { static: false })
    public saldosmaduracion: JasperComponent;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'SALDOSOBLIGACIONES', false, false);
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

    descargarReporteSaldosMaduracion(): void {
        this.saldosmaduracion.nombreReporteJasper = '42/saldos_maduracion.jasper';
        this.saldosmaduracion.nombreArchivo = 'SALDOS-MADURACION';
        this.saldosmaduracion.parametros.csucursalsaldo = this.mfiltros.csucursal;
        this.saldosmaduracion.parametros.fconsulta = super.fechaToInteger(this.mcampos.fproceso);

        this.saldosmaduracion.generaReporteCore();
    }

}
