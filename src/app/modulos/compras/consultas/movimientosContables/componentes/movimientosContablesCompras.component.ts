import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';

import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';

import { LovComprobanteCompraComponent } from '@cima/modulos/compras/lov/comprobantes/componentes/lov.comprobanteCompra.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';


@Component({
    selector: 'app-movimientos-contables',
    templateUrl: 'movimientosContablesCompras.html',
    standalone: true,
    imports: [SharedModule, LovComprobanteCompraComponent, JasperModule]
})
export class MovContaCompraComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovComprobanteCompraComponent, { static: false })
    lovComprobantes: LovComprobanteCompraComponent;

    @ViewChild('reportecontab', { static: false })
    public jaspercontab: JasperComponent;

    @ViewChild('reportecontabpago', { static: false })
    public jaspercontabpago: JasperComponent;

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

        this.crearDtoConsulta();
        super.consultar();
    }

    consultarPorFecha(fcontable: number) {
        if (this.estaVacio(this.mfiltrosigual.pk_coperacion)) {
            super.mostrarMensajeError('NÚMERO DE OPERACIÓN REQUERIDA');
            return;
        }
        if (this.estaVacio(fcontable)) {
            super.mostrarMensajeError('FECHA CONTABLE REQUERIDA');
            return;
        }

        this.rqConsulta.CODIGOCONSULTA = 'REVERSOCOMPRAS';
        this.rqConsulta.fechacontable = fcontable;
        this.rqConsulta.grabarlog = '1';

        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.freal', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TgenTransaccion', 'nombre', 'ntransaccion', 'i.pk.ctransaccion = t.ctransaccion and i.pk.cmodulo = t.cmodulo');
        consulta.setCantidad(50);
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
        this.mfiltrosigual.ctipooperacion = 'C';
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
        this.lovComprobantes.mfiltrosigual.esreembolso = false;
        this.lovComprobantes.mfiltrosigual.cmodulo = 17;
        this.lovComprobantes.showDialog();
    }


    fijarLovComprobantes(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.nmoneda = reg.registro.nmoneda;
            this.mfiltrosigual.pk_coperacion = reg.registro.pk.cfacturacompra;
            this.mcampos.nproveedor = reg.registro.mdatos.nproveedor;
            this.mcampos.numcomprobante = reg.registro.numcomprobante;

            if (!this.estaVacio(this.mcampos.fcontable)) {
                this.consultar();
            }
        }
    }

    descargarReporteContab(reg): void {
        this.jaspercontab.nombreReporteJasper = '17/contabilizacion_compra.jasper';
        this.jaspercontab.nombreArchivo = 'COMPROBANTE-CONTABILIZACION-COMPRA-' + reg.pk.coperacion + reg.pk.mensaje;

        this.jaspercontab.parametros.coperacion = String(reg.pk.coperacion);
        this.jaspercontab.parametros.mensaje = String(reg.pk.mensaje);
        this.jaspercontab.generaReporteCore();
    }

    descargarReporteContabPago(reg): void {
        this.jaspercontabpago.nombreReporteJasper = '17/contabilizacion_pago.jasper';
        this.jaspercontabpago.nombreArchivo = 'COMPROBANTE-CONTABILIZACION-PAGO-' + reg.pk.coperacion + reg.pk.mensaje;

        this.jaspercontabpago.formatoexportar = 'pdf';
        this.jaspercontabpago.parametros.coperacion = String(reg.pk.coperacion);
        this.jaspercontabpago.parametros.mensaje = String(reg.pk.mensaje);
        this.jaspercontabpago.generaReporteCore();
    }
}
