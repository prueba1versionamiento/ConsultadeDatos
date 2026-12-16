import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';

import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';

import { LovTransaccionesComponent } from '../../../../generales/lov/transacciones/componentes/lov.transacciones.component';
import { LovOperPlazoComponent } from '@cima/modulos/plazo/lov/oper/componentes/lov.operPlazo.component';
import { ConfigService } from '@cima/util/servicios/urlsdinamicas/config.service';
import { ConsultaGenericaService } from '@cima/util/servicios/consultagenerica/consultaGenerica.service';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-movimientos-contables-offline-plazo',
    templateUrl: 'movimientosContablesOfflinePlazo.html',
    standalone: true,
    imports: [SharedModule, LovOperPlazoComponent, LovTransaccionesComponent],
})
export class MovimientosContablesOfflinePlazoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;


    @ViewChild(LovOperPlazoComponent, { static: false })
    lovOperacion: LovOperPlazoComponent;

    @ViewChild(LovTransaccionesComponent, { static: false })
    private lovtransacciones: LovTransaccionesComponent;

    public lmovimientos: any = [];
    public mostrarDialogoMovContable = false;

    public sumadebitos = 0;
    public sumacreditos = 0;

    //Fechas para controlar el rango de fechas del calendario
    fechaMaxima: Date | null = null;
    defaultDate: Date = new Date();

    /* objeto para controlar los elemento de la consulta de offline*/
    private rqOffline: any = { 'mdatos': {}, cantidad: 0, pagina: 0 };

    constructor(router: Router, appService: AppService, private readonly configService: ConfigService, private readonly consultaGenericaService: ConsultaGenericaService) {
        super(router, appService, 'ABSTRACT', 'PLAZOMOVIMIENTO', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init();
    }

    ngAfterViewInit() {
        this.consultarFechaOffline('TPLAMOVIMIENTO');
    }


    crearNuevo() {
        // No existe para el padre
    }

    // Inicia CONSULTA *********************
    validaFiltrosConsulta(): boolean {
        if (this.estaVacio(this.mfiltros.pk_coperacion)) {
            super.mostrarMensajeError('NÚMERO DE OPERACIÓN REQUERIDA');
            return false;
        }

        if (this.estaVacio(this.mcampos.fcontable)) {
            super.mostrarMensajeError('FECHA CONTABLE REQUERIDA');
            return false;
        }

        if (this.estaVacio(this.fechaMaxima)) {
            super.mostrarMensajeError('DEBE PRIMERO EJECUTAR UN PROCESO ETL PARA PORDER VER LOS MOVIMIENTOS CONTABLES OFFLINE DE LA TABLA TPLAMOVIMIENTO');
            return false;
        }

        return super.validaFiltrosRequeridos();
    }

    consultar() {

        this.limpiarMensajes();
        if (!this.validaFiltrosConsulta()) {
            return;
        }

        this.rqOffline.fcontable = this.fechaToInteger(this.mcampos?.fcontable);
        this.rqOffline.coperacion = this.mfiltros.pk_coperacion;
        this.rqOffline.cmodulo = this.mfiltros?.cmodulo;
        this.rqOffline.ctransaccion = this.mfiltros?.ctransaccion;
        this.rqOffline.cantidad = 50;

        this.consultaGenericaService.consultaOffile(this.componentehijo, { baseurl: this.configService.getUrl('zima_offline_api') + '/plazo/movimientos/contables' });
    }

    public consultarAnterior() {
        if (!this.validaFiltrosConsulta()) {
            return;
        }

        this.consultaGenericaService.consultaOfflineAnterior(this.componentehijo, { baseurl: this.configService.getUrl('zima_offline_api') + '/plazo/movimientos/contables' });
    }

    public consultarSiguiente() {
        if (!this.validaFiltrosConsulta()) {
            return;
        }

        this.consultaGenericaService.consultaOfflineSiguiente(this.componentehijo, { baseurl: this.configService.getUrl('zima_offline_api') + '/plazo/movimientos/contables' });
    }

    consultaMovimientos(registro: any) {
        this.consultaMovimientosOffline(registro)
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        if (resp?.MOVIMIENTOSOFFLINE) {
            this.lregistros = resp.MOVIMIENTOSOFFLINE.map((mov: any) => {
                const movimientos = mov.entidad;
                movimientos.mdatos = mov.mdatos;
                return movimientos;
            });
        }
    }

    cerrarDialogoMovContable() {
        this.mostrarDialogoMovContable = false;
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
    }

    /**
     * La consulta se ejecuta en lov de operaciones vista.
     */
    public manejarDatosLovOperacionPlazo(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        this.mcampos.coperacion = resp.OPERACION[0].coperacion;
        this.mfiltros.pk_coperacion = this.mcampos.coperacion;
        this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
    }

    /**Muestra lov de operaciones de cartera. */
    mostrarLovOperacionPlazo(): void {
        this.lovOperacion.showDialogPersona();
    }

    /**Retorno de lov de operacion. */
    fijarLovOperacionPlazoSelec(reg: any): void {
        this.limpiarMensajes();
        this.mfiltros.pk_coperacion = reg.registro.coperacion;
        this.mcampos.nmoneda = reg.registro.nmoneda;
        this.mcampos.ntipoprod = reg.registro.nproducto + ' - ' + reg.registro.ntipoproducto;
    }

    /**Muestra lov de transacciones */
    mostrarLovTransacciones(): void {
        this.lovtransacciones.showDialog(6);
    }

    /**Retorno de lov de transacciones. */
    fijarLovTransaccionesSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.nmodulo = reg.registro.mdatos.nmodulo;
            this.mcampos.ntransaccion = reg.registro.nombre;
            this.mfiltros.cmodulo = reg.registro.pk.cmodulo;
            this.mfiltros.ctransaccion = reg.registro.pk.ctransaccion;
        }
    }

    consultarFechaOffline(codigoconsulta: string) {
        this.consultaGenericaService.ejecutaConsulta(this.componentehijo, this.configService.getUrl('zima_offline_api') + `/migracion/obtener/tabla/${codigoconsulta}`, null, false);
    }

    inicializaFechas(foffline: number) {
        this.fechaMaxima = this.integerToDate(foffline);

        this.defaultDate = new Date(this.fechaMaxima);
    }

    public postQueryGenerico(resp: any) {
        if (resp?.MOVIMIENTOS) {
            this.lmovimientos = resp.MOVIMIENTOS;
            this.mostrarDialogoMovContable = true;

            // Sumar el campo "debito" de cada movimiento
            this.sumadebitos = this.lmovimientos.reduce((acc: number, movimiento: any) => acc + (movimiento.debito || 0), 0);

            // Sumar el campo "credito" de cada movimiento
            this.sumacreditos = this.lmovimientos.reduce((acc: number, movimiento: any) => acc + (movimiento.credito || 0), 0);
        }

        if (resp?.FOFFLINE) {
            this.inicializaFechas(resp.FOFFLINE);
        }
    }

    obtenerJsonMantenimiento(registro: any) {
        return {
            mensaje: registro.pk.mensaje,
            fcontable: registro.fcontable,
        }
    }

    consultaMovimientosOffline(registro: any) {
        this.limpiarMensajes();
        const rqMantenimiento = this.obtenerJsonMantenimiento(registro);
        this.ejecutaMantenimiento(this.configService.getUrl('zima_offline_api') + '/plazo/movimientos/contables/detalle', rqMantenimiento, true);
    }

    ejecutaMantenimiento(url: string, rqMantenimiento: any, loading: boolean) {
        this.consultaGenericaService.ejecutarConsultaGenericaPost(url, rqMantenimiento, loading).subscribe({
            next: (resp: any) => {
                if (resp.cod != 'OK') {
                    return;
                }

                this.postQueryGenerico(resp);
            },
            error: (error: any) => {
                this.appService.dtoServicios.manejoError(this.tabid, error);
            }
        });
    }

}
