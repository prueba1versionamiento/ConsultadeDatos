import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-solca',
    templateUrl: 'solca.html',
    standalone: true,
    imports: [SharedModule, JasperModule],
})
export class SolcaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: false }) formFiltros: NgForm;

    @ViewChild('solca', { static: false })
    public solca: JasperComponent;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'SOLCA', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
        this.mcampos.finicio = this.fechaactual;
        this.mcampos.ffin = this.fechaactual;
        // this.mcampos.fproceso = this.fechaactual;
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

    reporteSolca(): void {
        this.solca.nombreReporteJasper = '7/solca.jasper';
        this.solca.nombreArchivo = 'SOLCA-' + this.appService.dtoServicios.mradicacion.fcontable;
        this.solca.parametros.finicio = super.fechaToInteger(this.mcampos.finicio);
        this.solca.parametros.ffin = super.fechaToInteger(this.mcampos.ffin);

        this.solca.generaReporteCore();
    }
}
