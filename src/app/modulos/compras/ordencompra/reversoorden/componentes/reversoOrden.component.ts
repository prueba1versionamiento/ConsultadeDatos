import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmationService } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovOrdenCompraComponent } from '@cima/modulos/compras/lov/ordencompra/componentes/lov.ordenCompra.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { ConfirmDialogModule } from 'primeng/confirmdialog';

@Component({
    selector: 'app-reverso-orden',
    templateUrl: 'reversoOrden.html',
    standalone: true,
    imports: [SharedModule, LovOrdenCompraComponent, ConfirmDialogModule]
})
export class ReversoOrdenComponent extends BaseComponent implements OnInit {

    @ViewChild(LovOrdenCompraComponent, { static: true })
    lovorden: LovOrdenCompraComponent;

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'TadqOperacionTransaccion', 'MOVIMIENTO', false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init();
    }


    crearNuevo() {
        // No existe para el padre
    }

    consultar() {
        if (this.mfiltrosigual.pk_coperacion === undefined) {
            super.mostrarMensajeError('NÚMERO DE FACTURA REQUERIDA');
            return;
        }
        this.rqConsulta.CODIGOCONSULTA = 'REVERSOCOMPRAS';

        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.freal', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TgenTransaccion', 'nombre', 'ntransaccion', 'i.pk.ctransaccion = t.ctransaccion and i.pk.cmodulo = t.cmodulo');
        consulta.setCantidad(50);
        this.addConsulta(consulta);
        super.consultar();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    grabar(): void {
        this.rqMantenimiento.reverso = 'Y';
        this.rqMantenimiento.mensajereverso = this.registro.pk.mensaje;
        super.grabar();
    }

    public postCommit(resp: any) {
        if (resp.cod === 'OK') {
            const lregistrosaux = [...this.lregistros];
            lregistrosaux.splice(this.lregistros.indexOf(this.registroSeleccionado), 1);
            this.lregistros = lregistrosaux;
        }
    }

    mostrarLovComprobantes(): void {
        this.lovorden.mfiltrosesp.cestadoorden = `IN('APR', 'FIN')`;
        this.lovorden.showDialog();
    }


    fijarLovComprobantes(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.nmoneda = reg.registro.nmoneda;
            this.mfiltrosigual.pk_coperacion = reg.registro.pk.cordencompra;
            this.mfiltrosigual.ctipooperacion = 'O';
            this.mcampos.nproveedor = reg.registro.mdatos.nproveedor;
            this.mcampos.numcomprobante = reg.registro.numcomprobante;
            this.consultar();
        }
    }
}
