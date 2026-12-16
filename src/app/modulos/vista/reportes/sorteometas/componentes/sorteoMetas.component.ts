import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { AfterViewInit } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';


@Component({
    selector: 'app-sorteo-meta',
    templateUrl: 'sorteoMetas.html',
    standalone: true,
    imports: [SharedModule, JasperModule]
})
export class SorteoMetasComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('vista', { static: false })
    public jasper: JasperComponent;

    public lnombresorteo: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'REVERSOCAJA', false, false);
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
    }

    public postCommit(resp: any) {
    }


    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const consultaSorteo = super.crearConsulta('TvisSorteo', 'Y', 't.nombre', {}, {});
        consultaSorteo.cantidad = 50;
        this.addConsultaCatalogos('SORTEOS', consultaSorteo, this.lnombresorteo, super.llenaListaCatalogo, 'pk.csorteo');

        this.ejecutarConsultaCatalogos();
    }

    public descargarReporte(): void {
        this.jasper.nombreReporteJasper = '5/reportesorteometas.jasper';
        this.jasper.nombreArchivo = 'METAS_PARA_EL_SORTEO';

        // Agregar parametros
        this.jasper.parametros.csorteo = this.mcampos.csorteo;

        this.jasper.generaReporteCore();
    }
}
