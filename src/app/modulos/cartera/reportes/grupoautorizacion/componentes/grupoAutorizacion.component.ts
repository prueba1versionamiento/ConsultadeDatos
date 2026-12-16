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
    selector: 'app-grupo-credito',
    templateUrl: 'grupoAutorizacion.html',
    standalone: true,
    imports: [SharedModule, JasperModule],
})
export class GrupoAutorizacionComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('grupocreditos', { static: false })
    public grupocreditos: JasperComponent;

    @ViewChild('grupcredsinmonto', { static: false })
    public grupcredsinmonto: JasperComponent;

    public lsucursales: SelectItem[] = [{ label: 'TODAS', value: 0 }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'CREDITOSAUTORIZA', false, false);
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
        this.grupocreditos.nombreReporteJasper = '7/sr_grupocreditousuario.jasper';
        this.grupocreditos.nombreArchivo = 'CREDITOS-GRUPO-AUTORIZACION';
        this.grupocreditos.parametros.csucursalreporte = this.mfiltros.csucursalreporte;

        this.grupocreditos.generaReporteCore();
    }
    descargarReporteSinMonto(): void {
        this.grupcredsinmonto.nombreReporteJasper = '7/sr_grupocreditousuariosinmonto.jasper';
        this.grupcredsinmonto.nombreArchivo = 'CREDITOS-GRUPO-AUTORIZACION-SIN-MONTO';
        this.grupcredsinmonto.parametros.csucursalreporte = this.mfiltros.csucursalreporte;

        this.grupcredsinmonto.generaReporteCore();
    }
}
