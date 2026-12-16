import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';

import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';

import { LovTransaccionesComponent } from '@cima/modulos/generales/lov/transacciones/componentes/lov.transacciones.component';
import { LovOrdenCompraComponent } from '@cima/modulos/compras/lov/ordencompra/componentes/lov.ordenCompra.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
    selector: 'app-movimientos-contables',
    templateUrl: 'movimientosContablesOrden.html',
    standalone: true,
    imports: [SharedModule, LovOrdenCompraComponent]
})
export class MovContaOrdenComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovOrdenCompraComponent, { static: true })
    lovorden: LovOrdenCompraComponent;

    @ViewChild(LovTransaccionesComponent, { static: false })
    private lovtransacciones: LovTransaccionesComponent;

    public lmovimientos: any = [];
    public mostrarDialogoMovContable = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TadqOperacionTransaccion', 'MOVIMIENTO', false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init();
    }

    ngAfterViewInit() {
    }


    crearNuevo() {
        // No existe para el padre
    }

    consultar() {
        if (this.estaVacio(this.mfiltrosigual.pk_coperacion)) {
            super.mostrarMensajeError('NÚMERO DE OPERACIÓN REQUERIDA');
            return;
        }
        if (this.estaVacio(this.mcampos.fcontable)) {
            super.mostrarMensajeError('FECHA CONTABLE REQUERIDA');
            return;
        }

        this.rqConsulta.CODIGOCONSULTA = 'REVERSOCOMPRAS';
        this.rqConsulta.fechacontable = this.fechaToInteger(this.mcampos.fcontable);
        this.rqConsulta.grabarlog = '1';

        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.freal', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TgenTransaccion', 'nombre', 'ntransaccion', 'i.pk.ctransaccion = t.ctransaccion and i.pk.cmodulo = t.cmodulo');
        consulta.setCantidad(50);
        this.addConsulta(consulta);
        this.rqConsulta.grabarlog = '1';
        super.consultar();
    }

    consultaMovimientos(registro: any) {
        this.rqConsulta.coperacion = registro.pk.coperacion;
        this.rqConsulta.mensajeaconsultar = registro.pk.mensaje;
        this.rqConsulta.fechacontable = registro.fcontable;
        this.rqConsulta.CODIGOCONSULTA = 'MOVIMIENTOSCONTCOMPRAS';
        this.rqConsulta.grabarlog = '0'; // el log se graba en la consulta principal.
        super.consultar();
    }

    public postQuery(resp: any) {
        if (this.rqConsulta.CODIGOCONSULTA === 'MOVIMIENTOSCONTCOMPRAS') {
            this.lmovimientos = resp.MOVIMIENTOS;
            this.mostrarDialogoMovContable = true;
        } else {
            super.postQueryEntityBean(resp);
        }
    }

    cerrarDialogoMovContable() {
        this.mostrarDialogoMovContable = false;
    }

    grabar(): void {
    }

    mostrarLovComprobantes(): void {
        this.lovorden.showDialog();
    }


    fijarLovComprobantes(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.nmoneda = reg.registro.nmoneda;
            this.mfiltrosigual.pk_coperacion = reg.registro.pk.cordencompra;
            this.mfiltrosigual.ctipooperacion = 'O';
            this.mcampos.nproveedor = reg.registro.mdatos.nproveedor;
            this.mcampos.numcomprobante = reg.registro.numcomprobante;
        }
    }

    mostrarLovTransacciones(): void {
        this.lovtransacciones.showDialog(5);
    }

    fijarLovTransaccionesSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.nmodulo = reg.registro.mdatos.nmodulo;
            this.mcampos.ntransaccion = reg.registro.nombre;
            this.mfiltros.cmodulo = reg.registro.pk.cmodulo;
            this.mfiltros.ctransaccion = reg.registro.pk.ctransaccion;
        }
    }
}
