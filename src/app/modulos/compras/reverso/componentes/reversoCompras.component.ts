import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmationService } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovComprobanteCompraComponent } from '../../lov/comprobantes/componentes/lov.comprobanteCompra.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { ConfirmDialogModule } from 'primeng/confirmdialog';


@Component({
    selector: 'app-reverso-compras',
    templateUrl: 'reversoCompras.html',
    standalone: true,
    imports: [SharedModule, LovComprobanteCompraComponent, ConfirmDialogModule]
})
export class ReversoComprasComponent extends BaseComponent implements OnInit {

    @ViewChild(LovComprobanteCompraComponent, { static: true })
    lovComprobantes: LovComprobanteCompraComponent;

    public lmovimientos: any = [];

    public mostrarDialogoMovContable = false;

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'TadqOperacionTransaccion', 'MOVIMIENTO', false, true);
    }

    ngOnInit() {
        this.componentehijo = this;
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

    consultaMovimientos(registro: any) {
        this.lconsulta = [];
        this.rqConsulta.coperacion = registro.pk.coperacion;
        this.rqConsulta.mensajeaconsultar = registro.pk.mensaje;
        this.rqConsulta.fechacontable = registro.fcontable;
        this.rqConsulta.CODIGOCONSULTA = 'MOVIMIENTOSCONTCOMPRAS';
        this.rqConsulta.grabarlog = '0'; // el log se graba en la consulta principal.
        super.consultar();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        if (this.rqConsulta.CODIGOCONSULTA === 'MOVIMIENTOSCONTCOMPRAS') {
            this.lmovimientos = resp.MOVIMIENTOS;
            this.mostrarDialogoMovContable = true;
        } else {
            super.postQueryEntityBean(resp);
        }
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

    mostrarLovComprobante(): void {
        // this.lovComprobantes.mfiltrosesp.cestatus = `in('CON','ABN','PAG')`;
        this.lovComprobantes.filtrarListaEstado(['CON', 'ABN', 'PAG']);
        this.lovComprobantes.mfiltrosigual.esreembolso = false;
        this.lovComprobantes.mfiltrosigual.cmodulo = 17;
        this.lovComprobantes.showDialog();
    }


    fijarLovComprobante(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.nmoneda = reg.registro.nmoneda;
            this.mfiltrosigual.pk_coperacion = reg.registro.pk.cfacturacompra;
            this.mfiltrosigual.ctipooperacion = 'C';
            this.mcampos.nproveedor = reg.registro.mdatos.nproveedor;
            this.mcampos.numcomprobante = reg.registro.numcomprobante;
            this.mcampos.ntipocomprobante = reg.registro.mdatos.ntipocomprobante;
            this.consultar();
        }
    }

    cerrarDialogoMovContable() {
        this.mostrarDialogoMovContable = false;
    }
}
