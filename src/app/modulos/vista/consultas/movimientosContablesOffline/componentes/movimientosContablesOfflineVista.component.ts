import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';

import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';

import { LovTransaccionesComponent } from '../../../../generales/lov/transacciones/componentes/lov.transacciones.component';
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { ConfigService } from '@cima/util/servicios/urlsdinamicas/config.service';
import { ConsultaGenericaService } from '@cima/util/servicios/consultagenerica/consultaGenerica.service';


@Component({
    selector: 'app-movimientos-contables-offline-vista',
    templateUrl: 'movimientosContablesOfflineVista.html',
    standalone: false
})
export class MovimientosContablesOfflineVistaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovOperVistaComponent, { static: false })
    lovOperacion: LovOperVistaComponent;

    @ViewChild(LovTransaccionesComponent, { static: false })
    private lovtransacciones: LovTransaccionesComponent;

    public lmovimientos: any = [];
    public mostrarDialogoMovContable = false;

    //Fechas para controlar el rango de fechas del calendario
    fechaMaxima: Date | null = null;
    defaultDate: Date = new Date();

    /* objeto para controlar los elemento de la consulta de offline*/
    private rqOffline: any = { 'mdatos': {}, cantidad: 0, pagina: 0 };

    constructor(router: Router, appService: AppService, private readonly configService: ConfigService, private readonly consultaGenericaService: ConsultaGenericaService) {
        super(router, appService, 'ABTRACT', 'MOVIMIENTOCONTABLEOFFLINE', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init();
    }

    ngAfterViewInit() {
        this.consultarFechaOffline('TVISMOVIMIENTO');
    }


    crearNuevo() {
        // No existe para el padre
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.limpiarMensajes();
        if (!this.validaFiltrosConsulta()) {
            return;
        }

        this.rqOffline.fcontable = this.fechaToInteger(this.mcampos.fcontable);
        this.rqOffline.coperacion = this.mfiltros.pk_coperacion;
        this.rqOffline.cmodulo = this.mfiltros.cmodulo;
        this.rqOffline.ctransaccion = this.mfiltros.ctransaccion;
        this.rqOffline.cantidad = 50;

        this.consultaGenericaService.consultaOffile(this.componentehijo, { baseurl: this.configService.getUrl('zima_offline_api') + '/vista/movimientos/contables' });

    }

    public consultarAnterior() {
        if (!this.validaFiltrosConsulta()) {
            return;
        }

        this.consultaGenericaService.consultaOfflineAnterior(this.componentehijo, { baseurl: this.configService.getUrl('zima_offline_api') + '/vista/movimientos/contables' });
    }

    public consultarSiguiente() {
        if (!this.validaFiltrosConsulta()) {
            return;
        }

        this.consultaGenericaService.consultaOfflineSiguiente(this.componentehijo, { baseurl: this.configService.getUrl('zima_offline_api') + '/vista/movimientos/contables' });
    }

    validaFiltrosConsulta(): boolean {
        const esValido = false;
        if (this.estaVacio(this.mfiltros.pk_coperacion)) {
            super.mostrarMensajeError('NÚMERO DE OPERACIÓN REQUERIDA');
            return esValido;
        }
        if (this.estaVacio(this.mcampos.fcontable)) {
            super.mostrarMensajeError('FECHA CONTABLE REQUERIDA');
            return esValido;
        }

        if (this.estaVacio(this.fechaMaxima)) {
            super.mostrarMensajeError('DEBE PRIMERO EJECUTAR UN PROCESO ETL PARA PORDER VER LOS MOVIMIENTOS OFFLINE DE LA TABLA TVISMOVIMIENTO');
            return esValido;
        }

        return !esValido;
    }

    consultaMovimientosOffline(registro: any) {
        this.limpiarMensajes();
        const rqMantenimiento = this.obtenerJsonMantenimiento(registro);
        this.ejecutaMantenimiento(this.configService.getUrl('zima_offline_api') + '/vista/movimientos/contables/detalle', rqMantenimiento, true);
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
    public manejarDatosLovOperacionVista(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        this.mfiltros.pk_coperacion = resp.OPERACION.coperacionvista;
    }

    /**Muestra lov de operaciones */
    mostrarLovOperacionVista(): void {
        this.lovOperacion.showDialogPersona();
    }


    /**Retorno de lov de operaciones. */
    fijarLovOperacionVistaSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltros.pk_coperacion = reg.registro.coperacion;
        }
    }

    /**Muestra lov de transacciones */
    mostrarLovTransacciones(): void {
        this.lovtransacciones.showDialog(5);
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

    obtenerJsonMantenimiento(registro: any) {
        return {
            coperacion: registro.pk.coperacion,
            mensaje: registro.pk.mensaje,
            fcontable: registro.fcontable,
        }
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

    public postQueryGenerico(resp: any) {
        if (resp?.MOVIMIENTOS) {
            this.lmovimientos = resp.MOVIMIENTOS;
            this.mostrarDialogoMovContable = true;
        }

        if (resp?.FOFFLINE) {
            this.inicializaFechas(resp.FOFFLINE);
        }
    }

    consultarFechaOffline(codigoconsulta: string) {
        this.consultaGenericaService.ejecutaConsulta(this.componentehijo, this.configService.getUrl('zima_offline_api') + `/migracion/obtener/tabla/${codigoconsulta}`, null, false);
    }

    inicializaFechas(foffline: number) {
        const nMeses = 1;
        this.fechaMaxima = this.integerToDate(foffline);

        this.defaultDate = new Date(this.fechaMaxima);
        this.defaultDate.setMonth(this.defaultDate.getMonth() - nMeses);
    }


}
