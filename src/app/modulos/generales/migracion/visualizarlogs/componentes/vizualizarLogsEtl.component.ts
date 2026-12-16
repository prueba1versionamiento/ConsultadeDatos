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
import { MultiSelectModule } from 'primeng/multiselect';

@Component({
    selector: 'app-vizualizar-logs-etl',
    templateUrl: 'vizualizarLogsEtl.html',
    standalone: true,
    imports: [SharedModule, CardModule, DividerModule, MultiSelectModule],
})
export class VizualizarLogsEtlComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovMigTablaComponent, { static: false })
    public lovMigTabla: LovMigTablaComponent;

    lmeses: SelectItem[] = [{ label: '...', value: null }];
    ltablas: any[] = [];
    llogsejecucion: any[] = [];

    lEstados: SelectItem[] = [
        { label: '...', value: null },
        { label: 'Proceso', value: 'P' },
        { label: 'Finalizado', value: 'F' },
        { label: 'Con errores', value: 'E' }
    ];

    /* objeto para controlar los elemento de la consulta de offline*/
    private rqOffline: any = { 'mdatos': {}, cantidad: 0, pagina: 0 };

    constructor(router: Router, appService: AppService, private consultaGenericaService: ConsultaGenericaService, private configService: ConfigService) {
        super(router, appService, 'ABSTRACT', 'LOGSETL', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
        this.consultarTodasTablas();
    }

    consultarTodasTablas() {
        this.consultaGenericaService.ejecutaConsulta(this.componentehijo, this.configService.getUrl('zima_offline_api') + '/migracion/obtener/tablas', null, true);
    }

    public postQueryGenerico(resp: any) {
        if (resp.TABLAS) {
            this.ltablas = [];
            resp.TABLAS.forEach(element => {
                this.ltablas.push({ label: element.pk, value: element.pk });
            });
        }
    }

    grabar() {
    }


    ejecutaMantenimiento(url: string, rqMantenimiento: any, loading: boolean) {
        this.consultaGenericaService.ejecutarConsultaGenericaPost(url, rqMantenimiento, loading).subscribe({
            next: (resp: any) => {
                if (resp.cod != 'OK') {
                    return;
                }

                this.postCommitGenerico(resp);
            },
            error: (error: any) => {
                console.error('Error en el mantenimiento generica sss : ', error);
                this.appService.dtoServicios.manejoError(this.tabid, error);
            }
        });
    }

    public postCommitGenerico(resp: any) {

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
        this.rqOffline.finicio = this.fechaToInteger(this.mcampos.finicio);
        this.rqOffline.ffin = this.mcampos?.ffin ? this.fechaToInteger(this.mcampos.ffin) : null;
        this.rqOffline.tablas = this.mcampos?.tablas;
        this.rqOffline.cestado = this.mcampos?.estado;
        this.rqOffline.cejecucion = this.mcampos?.cejecucion;
        this.rqOffline.cantidad = 50;

        this.consultaGenericaService.consultaOffile(this.componentehijo, { baseurl: this.configService.getUrl('zima_offline_api') + '/pentaho/logs/v1' });

    }

    public consultarAnterior() {
        if (!this.validaFiltrosConsulta()) {
            return;
        }

        this.consultaGenericaService.consultaOfflineAnterior(this.componentehijo, { baseurl: this.configService.getUrl('zima_offline_api') + '/pentaho/logs/v1' });
    }

    public consultarSiguiente() {
        if (!this.validaFiltrosConsulta()) {
            return;
        }

        this.consultaGenericaService.consultaOfflineSiguiente(this.componentehijo, { baseurl: this.configService.getUrl('zima_offline_api') + '/pentaho/logs/v1' });
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }

        this.lregistros = resp?.LOGS;
    }

    validaFiltrosConsulta(): boolean {
        const esValido = false;
        if (this.estaVacio(this.mcampos?.finicio)) {
            super.mostrarMensajeError('FECHA DE INICIO DE EJECUCION REQUERIDA.');
            return esValido;
        }

        return !esValido;
    }

    getEstadoLabel(estado: string): string {
        return this.lEstados.find((item: any) => item.value === estado)?.label ?? '';
    }

}
