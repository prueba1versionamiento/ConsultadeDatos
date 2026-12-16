import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { ConsultaGenericaService } from '@cima/util/servicios/consultagenerica/consultaGenerica.service';
import { ConfigService } from '@cima/util/servicios/urlsdinamicas/config.service';
import { LovMigTablaComponent } from '@cima/modulos/generales/lov/migtabla/componentes/lov.migtabla.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { CardModule } from 'primeng/card';
import { DividerModule } from 'primeng/divider';

@Component({
    selector: 'app-ejecucion-etl',
    templateUrl: 'ejecucionEtl.html',
    standalone: true,
    imports: [SharedModule, CardModule, DividerModule, LovMigTablaComponent],
})
export class EjecucionEtlComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovMigTablaComponent, { static: false })
    public lovMigTabla: LovMigTablaComponent;

    lmeses: SelectItem[] = [{ label: '...', value: null }];
    ltablas: any[] = [];
    llogsejecucion: any[] = [];

    lEstados: SelectItem[] = [
        { label: 'Proceso', value: 'P' },
        { label: 'Finalizado', value: 'F' },
        { label: 'Con errores', value: 'E' }
    ];

    /* objeto para controlar los elemento de la consulta de offline*/
    private rqOffline: any = { 'mdatos': {}, cantidad: 0, pagina: 0 };

    constructor(router: Router, appService: AppService, private consultaGenericaService: ConsultaGenericaService, private configService: ConfigService) {
        super(router, appService, 'ABSTRACT', 'MANTTIPODOCUMENTO', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
        this.consultarMeses();
    }

    consultarMeses() {
        this.consultaGenericaService.ejecutaConsulta(this.componentehijo, this.configService.getUrl('zima_offline_api') + '/migracion/obtener/meses', null, true);
    }

    public postQueryGenerico(resp: any) {
        if (resp.MESES) {
            resp.MESES.forEach(element => {
                this.lmeses.push({ label: element.nombre, value: element.pk });
            });
        }
    }

    filtrarPorMes(cmes: number) {
        if (this.estaVacio(cmes)) {
            this.mostrarMensajeError('DEBE PRIMERO SELECCIONAR UN MES');
            return;
        }
        this.lovMigTabla.mcampos.cmes = cmes;
        this.lovMigTabla.consultar();
        this.lovMigTabla.showDialog();
    }

    obtenerJsonMantenimiento() {
        return {
            cantidad: 10,
            pagina: 0,
            mdatos: {},
            crepositorio: "ETLOFFLINE",
            tablas: this.mcampos.tablas,
            cusuario: this.appService.dtoServicios.mradicacion.cusuario,
            hilos: this.mcampos.hilos != null ? String(this.mcampos.hilos) : "0",
            ccompania: this.appService.dtoServicios.mradicacion.ccompania,
            ncompania: this.appService.dtoServicios.mradicacion.ncompania,
            mparamsjobs: {
                // para pruebas usar fecha simulando el ultimo dia del mes anterior dd-MM-yyyy
                //FONLINE: "'30-07-2024'"
            }
        }
    }

    grabar() {
        if (this.estaVacio(this.mcampos.tablas) && this.estaVacio(this.mcampos.meses)) {
            this.mostrarMensajeInfo("FILTROS REQUERIDOS PARA EJECUTAR EL ETL");
            return;
        }

        if (this.enproceso) {
            this.mostrarMensajeInfo("PROCESO EN EJECUCION, ESPERE A QUE FINALICE");
            return;
        }

        if (this.grabo) {
            this.mostrarMensajeError('TRANSACCIÓN YA APLICADA');
            return true; // Control de un solo commit
        }

        const rqMantenimiento = this.obtenerJsonMantenimiento();
        this.ejecutaMantenimiento(this.configService.getUrl('zima_offline_api') + '/pentaho/ejecutarEtl', rqMantenimiento, true);
    }


    ejecutaMantenimiento(url: string, rqMantenimiento: any, loading: boolean) {
        this.enproceso = true;
        this.consultaGenericaService.ejecutarConsultaGenericaPost(url, rqMantenimiento, loading).subscribe({
            next: (resp: any) => {
                this.enproceso = false;
                if (resp.cod != 'OK') {
                    return;
                }
                this.grabo = true;

                this.postCommitGenerico(resp);
            },
            error: (error: any) => {
                this.appService.dtoServicios.manejoError(this.tabid, error);
                this.enproceso = false;
                this.grabo = false;
            }
        });
    }

    public postCommitGenerico(resp: any) {
        this.mostrarMensajeSuccess(resp.msgusu);
        this.mcampos.cejecucion = resp.CEJECUCION;
        setTimeout(() => {
            this.consultar();
        }, 2000);
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.consultarLogs();
    }

    consultarLogs() {
        if (!this.validaFiltrosConsulta()) {
            return;
        }

        //this.rqConsulta.CODIGOCONSULTA = 'MOVIMIENTOVISTA';
        this.rqOffline.cejecucion = this.mcampos.cejecucion;
        this.rqOffline.cantidad = 50;

        this.consultaGenericaService.consultaOffile(this.componentehijo, { baseurl: this.configService.getUrl('zima_offline_api') + '/pentaho/logs' });

    }

    public consultarAnterior() {
        if (!this.validaFiltrosConsulta()) {
            return;
        }

        this.consultaGenericaService.consultaOfflineAnterior(this.componentehijo, { baseurl: this.configService.getUrl('zima_offline_api') + '/pentaho/logs' });
    }

    public consultarSiguiente() {
        if (!this.validaFiltrosConsulta()) {
            return;
        }

        this.consultaGenericaService.consultaOfflineSiguiente(this.componentehijo, { baseurl: this.configService.getUrl('zima_offline_api') + '/pentaho/logs' });
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        if (resp?.LOGS) {
            this.lregistros = resp.LOGS;
        }
    }

    validaFiltrosConsulta(): boolean {
        const esValido = false;
        if (this.estaVacio(this.mcampos?.cejecucion)) {
            super.mostrarMensajeError('CODIGO DE EJECUCION REQUERIDA, PRIMERO EJECUTE UN ETL');
            return esValido;
        }

        return !esValido;
    }

    fijarEventoTablas(event: any) {
        if (event.registro) {
            this.ltablas = [];
            this.ltablas = event.registro;
            this.mcampos.tablas = event.registro.map((element: any) => element.pk);
        }
    }

    getEstadoLabel(estado: string): string {
        return this.lEstados.find((item: any) => item.value === estado)?.label ?? 'Desconocido';
    }

}
