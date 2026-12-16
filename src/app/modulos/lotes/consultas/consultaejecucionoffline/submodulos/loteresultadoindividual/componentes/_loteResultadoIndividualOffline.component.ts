import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ConfigService } from '@cima/util/servicios/urlsdinamicas/config.service';
import { ConsultaGenericaService } from '@cima/util/servicios/consultagenerica/consultaGenerica.service';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
    selector: 'app-lote-resultado-individual-offline',
    templateUrl: '_loteResultadoIndividualOffline.html',
    standalone: true,
    imports: [SharedModule]
})
export class LoteResultadoIndividualOfflineComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    //  @Input() lote: any;
    /* objeto para controlar los elemento de la consulta de offline*/
    private rqOffline: any = { 'mdatos': {}, cantidad: 0, pagina: 0 };

    constructor(router: Router, appService: AppService, private readonly configService: ConfigService, private readonly consultaGenericaService: ConsultaGenericaService) {// ya estan definidos los alias
        super(router, appService, 'ABSTRACT', 'LOTEINDIVIDUAL', false); // true cuendo es pk compuesto
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
    }

    crearNuevo() {// primero crea un registro
        //    super.crearNuevo();
    }

    actualizar() { // Cuando doy confirmar se ejecuta
        //    super.actualizar();
    }

    eliminar() {
        //    super.eliminar();
    }

    cancelar() {
        //    super.cancelar();
    }

    public selectRegistro(registro: any) {
        //    super.selectRegistro(registro);
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.limpiarMensajes();
        if (!this.validaFiltrosConsulta()) {
            return;
        }

        this.rqOffline.clote = this.mfiltros?.pk_clote;
        this.rqOffline.fproceso = this.mfiltros?.pk_fproceso;
        this.rqOffline.numeroejecucion = this.mfiltros.pk_numeroejecucion;
        this.rqOffline.cidentificador = this.mfiltros.pk_cidentificador !== null && this.mfiltros.pk_cidentificador !== '' ? this.mfiltros.pk_cidentificador : null;
        this.rqOffline.cantidad = 50;

        this.consultaGenericaService.consultaOffile(this.componentehijo, { baseurl: this.configService.getUrl('zima_offline_api') + '/lote/resultado/individual' });
    }

    public consultarAnterior() {
        if (!this.validaFiltrosConsulta()) {
            return;
        }

        this.consultaGenericaService.consultaOfflineAnterior(this.componentehijo, { baseurl: this.configService.getUrl('zima_offline_api') + '/lote/resultado/individual' });
    }

    public consultarSiguiente() {
        if (!this.validaFiltrosConsulta()) {
            return;
        }

        this.consultaGenericaService.consultaOfflineSiguiente(this.componentehijo, { baseurl: this.configService.getUrl('zima_offline_api') + '/lote/resultado/individual' });
    }

    public crearDtoConsulta(): Consulta {
        return null;
    }

    public fijarFiltrosConsulta() {
        // this.mfiltros.pk_clote = this.lote;
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        if (resp?.LOTEINDIVIDUAL) {
            this.lregistros = resp.LOTEINDIVIDUAL.map((mov: any) => {
                const entidad = mov.entidad;
                entidad.mdatos = {};
                Object.keys(mov).forEach((key) => {
                    if (key !== 'entidad') {
                        entidad.mdatos[key] = mov[key];
                    }
                });

                return entidad;
            });
            this.rqOffline.numeroejecucion = null;
        }
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
    }

    public crearDtoMantenimiento() {
    }

    public postCommit(resp: any, dtoext = null) {
        super.postCommitEntityBean(resp, dtoext);
    }

    consultarCatalogos(): any {
    }

}

