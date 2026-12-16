import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { BovedaMovimientosComponent } from '../submodulos/bovedamovimientos/componentes/_bovedaMovimientos.component';
import { EntregaRecepcionEfectivoComponent } from '../submodulos/entregarecepcionefectivo/componentes/_entregaRecepcionEfectivo.component';
import { ControlCierreCajaComponent } from '../submodulos/controlcierrecajas/componentes/_controlCierreCaja.component';
import { BovedaBancoComponent } from '../submodulos/bovedabanco/componentes/_BovedaBanco.component';
import { DepositoChequesComponent } from '../submodulos/depositocheques/componentes/_depositoCheques.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../../util/componentes/jasper/jasper.module';
import { DocsTransaccionModule } from '@cima/modulos/documentos/util/docstransaccion/docsTransaccion.module';
@Component({
    selector: 'app-reemision-documentos-boveda',
    templateUrl: 'reemisionDocumentosBoveda.html',
    standalone: true,
    imports: [SharedModule, JasperModule, DocsTransaccionModule, BovedaMovimientosComponent, EntregaRecepcionEfectivoComponent, ControlCierreCajaComponent, BovedaBancoComponent, DepositoChequesComponent]

})
export class ReemisionDocumentosBovedaComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(BovedaMovimientosComponent, { static: true })
    private movimientosBoveda: BovedaMovimientosComponent;

    @ViewChild(EntregaRecepcionEfectivoComponent, { static: true })
    private entregaRececpcionEfectivo: EntregaRecepcionEfectivoComponent;

    @ViewChild(ControlCierreCajaComponent, { static: true })
    private controlCierreCaja: ControlCierreCajaComponent;

    @ViewChild(BovedaBancoComponent, { static: true })
    private bovedaBanco: BovedaBancoComponent;

    @ViewChild(DepositoChequesComponent, { static: true })
    private depositoCheques: DepositoChequesComponent;

    private CCATALOGO_TRANSACCIONES_BOVEDA = 9436;
    public lReportesTransacciones: SelectItem[] = [{ label: '...', value: null }];

    private CTRANSACCION_MOV_BOVEDA = 900;
    private CTRANSACCION_RECEPCION_EFECTIVO = 801;
    private CTRANSACCION_CIERRE_CAJA = 715;
    private CTRANSACCION_INC_EFECTIVO_BANCO = 640;
    private CTRANSACCION_DISM_EFECTIVO_BANCO = 639;
    private CTRANSACCION_DEPOSITO_CHEQUE = 905;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'REEMISIONBOVEDA', false, false);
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
        const mfiltrosReportesManUsuario: any = { 'pk_ccatalogo': this.CCATALOGO_TRANSACCIONES_BOVEDA };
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
        if (Number(resultado.value) === this.CTRANSACCION_MOV_BOVEDA) {
            this.movimientosBoveda.tran = Number(this.mcampos.tiporeporte);
            this.movimientosBoveda.actualizarFiltros(Number(this.mcampos.tiporeporte));
        }

        if (Number(resultado.value) === this.CTRANSACCION_RECEPCION_EFECTIVO) {
            this.entregaRececpcionEfectivo.tran = Number(this.mcampos.tiporeporte);
            this.entregaRececpcionEfectivo.actualizarFiltros(Number(this.mcampos.tiporeporte));
        }

        if (Number(resultado.value) === this.CTRANSACCION_CIERRE_CAJA) {
            this.controlCierreCaja.tran = Number(this.mcampos.tiporeporte);
            this.controlCierreCaja.actualizarFiltros(Number(this.mcampos.tiporeporte));
        }

        if (Number(resultado.value) === this.CTRANSACCION_INC_EFECTIVO_BANCO) {
            this.bovedaBanco.tran = Number(this.mcampos.tiporeporte);
            this.bovedaBanco.jasperapertura.parametros.nreporte = this.cortarCadenaLabel(resultado.label);
            this.bovedaBanco.actualizarFiltros(Number(this.mcampos.tiporeporte));
        }

        if (Number(resultado.value) === this.CTRANSACCION_DISM_EFECTIVO_BANCO) {
            this.bovedaBanco.tran = Number(this.mcampos.tiporeporte);
            this.bovedaBanco.jasperapertura.parametros.nreporte = this.cortarCadenaLabel(resultado.label);
            this.bovedaBanco.actualizarFiltros(Number(this.mcampos.tiporeporte));
        }

        if (Number(resultado.value) === this.CTRANSACCION_DEPOSITO_CHEQUE) {
            this.depositoCheques.tran = Number(this.mcampos.tiporeporte);
            this.depositoCheques.actualizarFiltros(Number(this.mcampos.tiporeporte));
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
