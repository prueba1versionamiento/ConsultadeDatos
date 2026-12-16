import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-inventarioconsolidado',
    templateUrl: 'inventarioConsolidado.html',
    standalone: true,
    imports: [SharedModule, JasperModule]
})
export class InventarioConsolidadoComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('jasper', { static: false })
    public jasper: JasperComponent;

    public lheadercols = [];

    public lconsolidado = [];

    public ldetallado = [];

    public totalpago = 0;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'INVENTARIOCONSOLIDADO', false, false);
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
        this.rqConsulta.mdatos.CODIGOCONSULTA = 'CONSOLIDADOINVENTARIO';
        this.rqConsulta.grabarlog = '0';
        this.rqConsulta.fechacorte = this.fechaToInteger(this.mcampos.fcorte);

        this.jasper.nombreArchivo = 'CONTROL_PROVEDURIA_CONSOLIDADO_' + this.fechaToInteger(this.mcampos.fcorte);
        this.jasper.parametros.titulo = 'ESTADO CONSOLIDADO DE PROVEEDURÍA';
        this.jasper.parametros.esdinamico = true;
        this.jasper.generaReporteCoreConsulta(this.rqConsulta, "REPORTE GENERADO EXITOSAMENTE");
    }
}
