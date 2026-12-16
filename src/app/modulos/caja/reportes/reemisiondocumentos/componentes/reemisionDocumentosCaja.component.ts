import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AperturaComponent } from '../submodulos/apertura/componentes/_apertura.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../../util/componentes/jasper/jasper.module';
import { DocsTransaccionModule } from '@cima/modulos/documentos/util/docstransaccion/docsTransaccion.module';
@Component({
    selector: 'app-reemision-documentos-caja',
    templateUrl: 'reemisionDocumentosCaja.html',
    standalone: true,
    imports: [SharedModule, JasperModule, AperturaComponent, DocsTransaccionModule]
})
export class ReemisionDocumentosCajaComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(AperturaComponent, { static: true })
    apertura: AperturaComponent;


    private CCATALOGO_TRANSACCIONES_CAJA = 9435;
    private CTRANSACCION_CIERRE_CAJA = 53;
    public lReportesTransacciones: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'REEMISIONCAJA', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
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

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const mfiltrosReportesManUsuario: any = { 'pk_ccatalogo': this.CCATALOGO_TRANSACCIONES_CAJA };
        const consultaReportesManUsuario = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', mfiltrosReportesManUsuario, {});
        consultaReportesManUsuario.cantidad = 50;
        this.addConsultaCatalogos('TIPOREPORTE', consultaReportesManUsuario, this.lReportesTransacciones, super.llenaListaCatalogo, 'pk.cdetalle');

        this.ejecutarConsultaCatalogos();
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
    }

    public postCommit(resp: any) {
    }

    public cambiarTransaccion() {
        const resultado = this.lReportesTransacciones.find(e => {
            return e.value === this.mcampos.tiporeporte;
        });
        if (Number(resultado.value) != 0) {
            this.apertura.tran = Number(this.mcampos.tiporeporte);
            this.apertura.jasperapertura.parametros.nreporte = this.cortarCadenaLabel(resultado.label);
            this.apertura.actualizarFiltros(Number(this.mcampos.tiporeporte));
        }
    }

    private cortarCadenaLabel(label: string): string {
        let resultado = label;
        const partes = label.split(".", 2);
        if (!this.estaVacio(partes[1])) {
            return partes[1].trim();
        } else {
            return resultado;
        }
    }

}
