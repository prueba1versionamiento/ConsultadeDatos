import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';


@Component({
    selector: 'app-car-pagos',
    templateUrl: '_pagos.html',
    standalone: true,
    imports: [SharedModule, JasperModule],
})
export class PagosComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('repcons', { static: false })
    public repcons: JasperComponent;

    @ViewChild('repdet', { static: false })
    public repdet: JasperComponent;

    @ViewChild('tblamortcobrado', { static: false })
    public tblamortcobrado: JasperComponent;

    public lheadercols = [];

    public lconsolidado = [];

    public ldetallado = [];

    public totalpago = 0;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'PAGOS', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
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

    public selectRegistro(registro: any) {
    }

    consultar() {
        if (this.mfiltrosigual.coperacion === 0 || this.mfiltrosigual.coperacion === undefined) {
            this.mostrarMensajeError('OPERACIÓN REQUERIDA');
            return;
        }
        this.rqConsulta.coperacion = this.mfiltrosigual.coperacion;
        this.rqConsulta.mdatos.CODIGOCONSULTA = 'PAGOSOPERACIONCARTERA';
        this.rqConsulta.grabarlog = '0';
        super.consultar();
    }

    public consultarAnterior() {
    }

    public consultarSiguiente() {
    }

    public fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);

        if (resp.cod !== 'OK') {
            return;
        }
        this.lheadercols = resp.LHEADERCOLS;
        this.lconsolidado = resp.LCONSOLIDADO;
        this.ldetallado = resp.LDETALLADO;

        this.totalpago = 0;
        if (this.lconsolidado.length > 0) {
            for (const i in this.lconsolidado) {
                if (this.lconsolidado.hasOwnProperty(i)) {
                    const item = this.lconsolidado[i];
                    this.totalpago += item.monto;
                    const ldetalle = this.obtenerDetalle(item)
                    if (ldetalle.length > 0) {
                        item.ldetalle = ldetalle;
                    }
                }
            }
            this.totalpago = Math.round(this.totalpago * 100) / 100;
        }
    }

    grabar(): void {
    }

    public crearDtoMantenimiento() {
    }

    public postCommit(resp: any) {
    }

    obtenerDetalle(itempadre) {
        const ldetalle = [];
        let totaldetalle = 0;
        for (const i in this.ldetallado) {
            if (this.ldetallado.hasOwnProperty(i)) {
                const item = this.ldetallado[i];
                if (item.mensaje === itempadre.mensaje) {
                    ldetalle.push(item);
                    totaldetalle += item.monto;
                }
            }
        }
        itempadre.totaldetalle = Math.round(totaldetalle * 100) / 100;
        return ldetalle;
    }

    descargarReporteConsolidado(): void {
        // this.repcons.nombreReporteJasper = '7/pagos_operacion_cons.jasper';
        this.repcons.nombreArchivo = 'PAGOS_OPERACION_CONSOLIDADO_' + this.mfiltrosigual.coperacion;
        this.repcons.parametros.titulo = 'ESTADO DE PAGOS DE CRÉDITO CONSOLIDADO';
        this.repcons.parametros.coperacion = this.mfiltrosigual.coperacion;
        this.repcons.parametros.esdinamico = true;
        this.repcons.generaReporteCoreConsulta(this.rqConsulta);
    }

    descargarReporteDetallado(): void {
        this.repdet.nombreReporteJasper = '7/pagos_operacion_det.jasper';
        this.repdet.nombreArchivo = 'PAGOS_OPERACION_DETALLADO_' + this.mfiltrosigual.coperacion;
        this.repdet.parametros.coperacion = this.mfiltrosigual.coperacion;
        this.repdet.parametros.esdetallado = true;
        this.repdet.generaReporteCore();
    }

}
