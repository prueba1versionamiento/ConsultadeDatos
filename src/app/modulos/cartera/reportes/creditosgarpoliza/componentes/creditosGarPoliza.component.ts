import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-cred-pol',
    templateUrl: 'creditosGarPoliza.html',
    standalone: true,
    imports: [SharedModule, JasperModule],
})
export class CreditosGarPolizaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('creditospol', { static: false })
    public creditospol: JasperComponent;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'CREDITOSPOLIZA', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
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
        // No tiene grabar.
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consSuc = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consSuc.cantidad = 30;
        this.addConsultaCatalogos('SUCURSAL', consSuc, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

        this.ejecutarConsultaCatalogos();
    }

    descargarReporte(): void {
        this.creditospol.nombreReporteJasper = '7/prestamo_garantia_poliza.jasper';
        this.creditospol.nombreArchivo = 'CREDITOS-GARANTIA-POLIZA';
        this.creditospol.parametros.csucursalcred = this.mfiltros.csucursal;
        this.creditospol.parametros.finicio = super.fechaToInteger(this.mcampos.finicio);
        this.creditospol.parametros.ffin = super.fechaToInteger(this.mcampos.ffin);

        this.creditospol.generaReporteCore();
    }
}
