import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-cartera-diaria',
    templateUrl: 'carteraDiaria.html',
    standalone: true,
    imports: [SharedModule, JasperModule],
})
export class CarteraDiariaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: false }) formFiltros: NgForm;

    @ViewChild('carteradiaria', { static: false })
    public carteradiaria: JasperComponent;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'CARTERADIARIA', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
        this.mcampos.fcorte = this.fechaactual;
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

    reporteCarteraDiaria(): void {
        this.carteradiaria.nombreReporteJasper = '7/carteraDiaria.jasper';
        this.carteradiaria.nombreArchivo = 'CARTERA-DIARIA-' + this.appService.dtoServicios.mradicacion.fcontable;
        this.carteradiaria.parametros.fcorte = super.fechaToInteger(this.mcampos.fcorte);

        this.carteradiaria.generaReporteCore();
    }
}
