import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';

import { SelectItem } from 'primeng/api';
import { LoteResultadoCabeceraOfflineComponent } from '../submodulos/loteresultadocabecera/componentes/_loteResultadoCabeceraOffline.component';
import { LoteResultadoPrevioOfflineComponent } from '../submodulos/loteresultadoprevio/componentes/_loteResultadoPrevioOffline.component';
import { LoteResultadoIndividualOfflineComponent } from '../submodulos/loteresultadoindividual/componentes/_loteResultadoIndividualOffline.component';
import { LoteResultadoFinOfflineComponent } from '../submodulos/loteresultadofin/componentes/_loteResultadoFinOffline.component';
import { ConfigService } from '@cima/util/servicios/urlsdinamicas/config.service';
import { ConsultaGenericaService } from '@cima/util/servicios/consultagenerica/consultaGenerica.service';
import { SharedModule } from '../../../../../util/shared/shared.module';

@Component({
    selector: 'app-consulta-ejecucion-offline',
    templateUrl: 'consultaEjecucionOffline.html',
    standalone: true,
    imports: [SharedModule, LoteResultadoCabeceraOfflineComponent, LoteResultadoPrevioOfflineComponent, LoteResultadoIndividualOfflineComponent, LoteResultadoFinOfflineComponent],
})
export class ConsultaEjecucionOfflineComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LoteResultadoCabeceraOfflineComponent, { static: false })
    loteResultadoCabeceraComponent: LoteResultadoCabeceraOfflineComponent;

    @ViewChild(LoteResultadoPrevioOfflineComponent, { static: false })
    loteResultadoPrevioComponent: LoteResultadoPrevioOfflineComponent;

    @ViewChild(LoteResultadoIndividualOfflineComponent, { static: false })
    loteResultadoIndividualComponent: LoteResultadoIndividualOfflineComponent;

    @ViewChild(LoteResultadoFinOfflineComponent, { static: false })
    loteResultadoFinComponent: LoteResultadoFinOfflineComponent;

    public llote: SelectItem[] = [{ label: '...', value: null }];
    filtroLote: any;
    fproceso: any;

    index = 0;

    //Fechas para controlar el rango de fechas del calendario
    fechaMaxima: Date | null = null;
    defaultDate: Date = new Date();

    constructor(router: Router, appService: AppService, private readonly configService: ConfigService, private readonly consultaGenericaService: ConsultaGenericaService) {
        super(router, appService, 'ABSTRACT', 'DEFINICIONLOTES', false, false); // true cuendo es pk compuesto
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
        this.consultarFechaOffline('TLOTERESULTADO');
    }

    crearNuevo() {// primero crea un registro
        // No existe para el padre
    }

    actualizar() { // Cuando doy confirmar se ejecuta
        // No existe para el padre
    }

    eliminar() {
        // No existe para el padre
    }

    cancelar() {
        // No existe para el padre
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    // Inicia CONSULTA *********************
    consultar() {

        if (!this.validaFiltrosConsulta()) {
            return;
        }

        this.crearDtoConsulta();
        this.loteResultadoCabeceraComponent.consultar();
        this.loteResultadoPrevioComponent.consultar();
        this.loteResultadoIndividualComponent.consultar();
        this.loteResultadoFinComponent.consultar();
    }
    public crearDtoConsulta() {
        this.fijarFiltrosConsulta();

    }
    private fijarFiltrosConsulta() {
        const fechaProceso = this.fproceso ? this.fechaToInteger(this.fproceso) : null;
        this.loteResultadoCabeceraComponent.mfiltros.pk_fproceso = fechaProceso;
        this.loteResultadoPrevioComponent.mfiltros.pk_fproceso = fechaProceso;
        this.loteResultadoIndividualComponent.mfiltros.pk_fproceso = fechaProceso;
        this.loteResultadoFinComponent.mfiltros.pk_fproceso = fechaProceso;

        this.loteResultadoCabeceraComponent.mfiltros.pk_clote = this.filtroLote;
        this.loteResultadoPrevioComponent.mfiltros.pk_clote = this.filtroLote;
        this.loteResultadoIndividualComponent.mfiltros.pk_clote = this.filtroLote;
        this.loteResultadoFinComponent.mfiltros.pk_clote = this.filtroLote;
    }

    validaFiltrosConsulta(): boolean {
        if (this.estaVacio(this.fproceso)) {
            super.mostrarMensajeError('FECHA DE PROCESO REQUERIDA');
            return false;
        }

        if (this.estaVacio(this.fechaMaxima)) {
            super.mostrarMensajeError('DEBE PRIMERO EJECUTAR UN PROCESO ETL PARA PORDER VER LOS REGISTROS OFFLINE DE LA TABLA TLOTERESULTADO');
            return false;
        }

        return this.loteResultadoCabeceraComponent.validaFiltrosConsulta() && this.loteResultadoPrevioComponent.validaFiltrosRequeridos()
            && this.loteResultadoIndividualComponent.validaFiltrosRequeridos() && this.loteResultadoFinComponent.validaFiltrosRequeridos();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.loteResultadoCabeceraComponent.postQuery(resp);
        this.loteResultadoPrevioComponent.postQuery(resp);
        this.loteResultadoIndividualComponent.postQuery(resp);
        this.loteResultadoFinComponent.postQuery(resp);
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {

    }

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();
        let consultaLote: Consulta;
        if (this.mod == 14) {
            consultaLote = super.crearConsulta('TloteCodigo', 'Y', 't.nombre', {}, { pk: 'in(select lm.pk.clote from TloteModulo lm where lm.activo = 1 and lm.pk.cmodulo = 14 ) ' });
        } else {
            consultaLote = super.crearConsulta('TloteCodigo', 'Y', 't.nombre', {}, { pk: 'in(select lm.pk.clote from TloteModulo lm where lm.activo = 1 ) ' });
        }

        consultaLote.cantidad = 50;
        this.addConsultaCatalogos('LOTE', consultaLote, this.llote, this.llenarLote, 'pk', this.componentehijo);
        this.ejecutarConsultaCatalogos();
    }

    public llenarLote(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
        super.llenaListaCatalogo(pLista, pListaResp, campopk, false, componentehijo);
        componentehijo.filtroLote = pLista[0].value;
    }

    fijarNumeroEjecucion(event: any) {
        const numeroejecucion = event.numeroejecucion;

        this.loteResultadoPrevioComponent.mfiltros.pk_numeroejecucion = numeroejecucion;
        this.loteResultadoPrevioComponent.consultar();

        this.loteResultadoIndividualComponent.mfiltros.numeroejecucion = numeroejecucion;
        this.loteResultadoIndividualComponent.consultar();

        this.loteResultadoFinComponent.mfiltros.pk_numeroejecucion = numeroejecucion;
        this.loteResultadoFinComponent.consultar();

        this.index = 1;
    }

    handleChange(e) {
        this.index = e.index;
    }

    consultarFechaOffline(codigoconsulta: string) {
        this.consultaGenericaService.ejecutaConsulta(this.componentehijo, this.configService.getUrl('zima_offline_api') + `/migracion/obtener/tabla/${codigoconsulta}`, null, false);
    }

    public postQueryGenerico(resp: any) {
        if (resp?.FOFFLINE) {
            this.inicializaFechas(resp.FOFFLINE);
        }
    }

    inicializaFechas(foffline: number) {
        const nMeses = 1;
        this.fechaMaxima = this.integerToDate(foffline);

        this.defaultDate = new Date(this.fechaMaxima);
        this.defaultDate.setMonth(this.defaultDate.getMonth() - nMeses);
    }


}
