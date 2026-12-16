import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-generacion-archivocarga',
    templateUrl: 'generacionarchivocarga.html',
    standalone: true,
    imports: [SharedModule]
})
export class GeneracionArchivoCargaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    public lRegEntidad: SelectItem[] = [{ label: '...', value: null }];

    nFrecuencia: string;
    cFrecuencia: number;
    public iniciosgeneracionArchivo = false;

    constructor(router: Router, appService: AppService) {// ya estan definidos los alias
        super(router, appService, 'TregEstructura', 'ESTRUCTURA', false, true); // true cuendo es pk compuesto
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
        this.rqMantenimiento.descargararchivos = true;
        this.mcampos.fproceso = this.fechaactual;
    }

    crearNuevo() {// primero crea un registro
        //
    }

    actualizar() { // Cuando doy confirmar se ejecuta
        //
    }

    eliminar() {
        //
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        this.mfiltros.activo = 1;
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.nombre', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TregFrecuencia', 'nombre', 'nombreFrecuencia', 'i.pk = t.cfrecuencia');
        consulta.cantidad = 50;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
        this.mfiltrosigual.pk_centidad = 'CTCR';
        this.mfiltrosigual.pk_cestructura = 'TCR1';
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);

        if (this.lregistros.length > 0) {
            this.lregistros[0].seleccionado = true;
        }
    }

    grabar(): void {
        if (!this.formFiltros.valid) {
            this.mostrarMensajeError('FILTROS REQUERIDOS');
            return;
        }

        if (this.estaVacio(this.mcampos.finicio) || this.estaVacio(this.mcampos.ffin)) {
            return this.mostrarMensajeError('FECHAS REQUERIDAS');
        }

        const lpks = [];
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                const genera = this.lregistros[i]['seleccionado'];
                if (genera) {
                    lpks.push(this.lregistros[i].pk);
                }
            }
        }
        if (lpks.length <= 0) {
            this.mostrarMensajeError('REGISTROS NO SELECCIONADOS');
            return;
        }

        this.rqMantenimiento.LISTAESTRUCTURA = lpks;
        this.rqMantenimiento.FECHAPROCESO = this.fechaToString(this.mcampos.fproceso);
        this.rqMantenimiento.FECHAINICIO = this.fechaToInteger(this.mcampos.finicio);
        this.rqMantenimiento.FECHAFIN = this.fechaToInteger(this.mcampos.ffin);
        super.grabar();
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);

        if (resp.cod == 'OK') {
            this.iniciosgeneracionArchivo = true;
            if (resp.marchivosbytes) {
                for (let [key, value] of Object.entries(resp.marchivosbytes)) {
                    this.descargarBytes(value, 'zip', key.split('.').slice(0, -1).join('.'));
                }
            }
        }
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();
        const mfiltrosRegEntidad: any = { 'activo': 1 };
        const consultaRegEntidad = super.crearConsulta('TregEntidad', 'Y', 't.nombre', mfiltrosRegEntidad, {});
        this.addConsultaCatalogos('ENTIDADES', consultaRegEntidad, this.lRegEntidad, this.llenarRegEntidad, 'pk', this.componentehijo);

        this.ejecutarConsultaCatalogos();
    }

    public llenarRegEntidad(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
        super.llenaListaCatalogo(pLista, pListaResp, campopk, false, componentehijo);
        componentehijo.mfiltrosigual.pk_centidad = pLista[0].value;
    }

    postQueryCatalogos() {
        this.rqMantenimiento.SPINUMCORTE = 1;
    }
}
