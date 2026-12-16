import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { DetalleComponent } from '../tabs/detalle/_detalle.component';
import { SharedModule } from '../../../../../util/shared/shared.module';
import { JasperModule } from '../../../../../util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-aprobacion',
    templateUrl: 'aprobacion.html',
    standalone: true,
    imports: [SharedModule, DetalleComponent, JasperModule],
})
export class AprobacionComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('detalle', { static: true })
    detalle: DetalleComponent;

    public lsuculov: SelectItem[] = [{ label: '...', value: null }];

    public fini;

    public ffin;

    public fcontable: string;

    public todos = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TconComprobante', 'CABECERA', true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.crearNuevo();
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
        this.mcampos.camposfecha.pk.fcontable = null;
        this.fini = this.fechaactual;
        this.ffin = this.fechaactual;
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.registro.optlock = 0;
        this.registro.automatico = false;
    }

    actualizar() {
        if (this.registro.padre === undefined) {
            this.registro.padre = this.mfiltros.padre;
        }
        super.actualizar();
    }

    eliminar() {
        super.eliminar();
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);

        this.detalle.mfiltrosigual.pk_ccomprobante = this.registro.pk.ccomprobante;
        this.detalle.mfiltrosigual.pk_fcontable = this.registro.pk.fcontable;
        this.detalle.consultar();
    }

    consultar() {
        this.consultarConMensaje(false);
    }

    consultarConMensaje(acumulamsg = false) {
        this.acumularmensajes = acumulamsg;
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta() {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.ccomprobante', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.ccompania=t.pk.ccompania and i.pk.csucursal=t.csucursal');
        consulta.addSubquery('TconConcepto', 'nombre', 'nconcepto', 'i.pk.cconcepto=t.cconcepto');
        consulta.addSubquery('TconPlantilla', 'nombre', 'nplantilla', 'i.pk.cplantilla=t.cplantilla');

        consulta.cantidad = 20;
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
        this.mfiltrosigual.automatico = false;
        this.mfiltrosigual.aprobado = false;
        this.mfiltros.anulado = false;

        delete this.mfiltrosesp.pk_fcontable;
        if (!this.estaVacio(this.fini) && this.estaVacio(this.ffin)) {
            this.ffin = this.fini;
        }
        if (!this.estaVacio(this.ffin) && this.estaVacio(this.fini)) {
            this.fini = this.ffin;
        }
        if (!this.estaVacio(this.ffin) && !this.estaVacio(this.fini)) {
            this.mfiltrosesp.pk_fcontable = 'between ' + this.fechaToInteger(this.fini) + ' and ' + this.fechaToInteger(this.ffin);
            this.mfiltrosesp.pk_fcontable = this.mfiltrosesp.pk_fcontable + " and t.pk.fcontable > (select fcierre from TconCierreDia)";
        }

        delete this.mfiltrosesp.aprobado;
        if (!this.mfiltrosigual.aprobado) {
            delete this.mfiltrosigual.aprobado;
            this.mfiltrosesp.aprobado = ' = false or aprobado is null';
        }
        delete this.mfiltrosesp.anulado;
        if (!this.mfiltrosigual.anulado) {
            delete this.mfiltrosigual.anulado;
            this.mfiltrosesp.anulado = ' = false or anulado is null';
        }
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = [];
        this.crearDtoMantenimiento();
        const lccomprobantes = this.obtenerCodigosComprobantes();
        if (lccomprobantes.length <= 0) {
            this.mostrarMensajeError('COMPROBANTES NO SELECCIONADOS');
            return;
        }
        this.rqMantenimiento['LCOMPROBANTES'] = lccomprobantes;
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any, dtoext = null) {
        super.postCommitEntityBean(resp, dtoext);

        if (resp.cod === 'OK') {
            this.enproceso = false;
            this.consultarConMensaje(true);
        }
    }

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 50;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsuculov, this.llenarSucursales, 'pk.csucursal', this.componentehijo, true);

        this.ejecutarConsultaCatalogos();
    }

    public llenarSucursales(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
        componente.llenaListaCatalogo(pLista, pListaResp, campopk, agregaRegistroVacio);
    }

    seleccionarTodos() {
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                this.lregistros[i].mdatos.aprobar = this.todos;
            }
        }
    }

    obtenerCodigosComprobantes() {
        const lccomprobantes = [];
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                const item = this.lregistros[i];
                if (!this.estaVacio(item.mdatos.aprobar) && item.mdatos.aprobar) {
                    lccomprobantes.push(item.pk);
                }
            }
        }
        return lccomprobantes;
    }

    descargarReporte(): void {
        // if (this.estaVacio(this.comprobanteComponent.mfiltros.pk_ccomprobante)) {
        //     return;
        // }
        // const comprobante = this.comprobanteComponent.mfiltros.pk_ccomprobante;
        // this.jasper.nombreReporteJasper = '10/comprobante.jasper';
        // this.jasper.nombreArchivo = 'COMPROBANTE-' + comprobante;

        // // Agregar parametros
        // this.jasper.parametros.ccomprobante = comprobante;
        // this.jasper.parametros.fechacomprobante = this.comprobanteComponent.registro.pk.fcontable;
        // this.jasper.parametros.particioncomprobante = parseInt(this.jasper.parametros.fechacomprobante.toString().substring(0, 6), 10);

        // this.jasper.generaReporteCore();
    }
}
