import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { BpmDatosComponent } from '../../../../bpm/util/bpmdatos/componentes/bpmDatos.component';

import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { DatosGeneralesComponent } from '../../ingresotarjetacredito/submodulos/datosgenerales/_datosGenerales.component';
import { SolicitudComponent } from '../../ingresotarjetacredito/submodulos/datosgenerales/_solicitud.component';
import { SelectItem } from 'primeng/api';
import { TarjetaAdicionalComponent } from '../../ingresotarjetacredito/submodulos/tarjetaadicionales/_tarjetadicionales.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '../../../../../util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { CabeceraComponent } from '../../ingresotarjetacredito/componentes/cabecera.component';

@Component({
    selector: 'app-solicitud-impresion',
    templateUrl: 'solicitudFlujoImpresion.html',
    standalone: true,
    imports: [SharedModule, BpmDatosComponent, JasperModule, TarjetaAdicionalComponent, SolicitudComponent, DatosGeneralesComponent],
})
export class SolicitudFlujoImpresionComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(DatosGeneralesComponent, { static: false })
    datosGeneralesComponent: DatosGeneralesComponent;

    @ViewChild(SolicitudComponent, { static: true })
    solicitudComponent: SolicitudComponent;

    @ViewChild(TarjetaAdicionalComponent, { static: true })
    tarjetaAdicionalComponent: TarjetaAdicionalComponent;

    @ViewChild(BpmDatosComponent, { static: true })
    bpmDatosComponent: BpmDatosComponent;

    @ViewChild('pagare', { static: false })
    public jasperpagare: JasperComponent;

    @ViewChild('authdeb', { static: false })
    public jasperauthdeb: JasperComponent;

    @ViewChild('authdon', { static: false })
    public jasperauthdon: JasperComponent;

    private csolicitud = 0;

    public lagencias: SelectItem[] = [{ label: '...', value: null }];
    public lagenciastotal: any = [];
    public lsucursales: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService, public route: ActivatedRoute) {
        super(router, appService, 'ABSTRACT', 'CREASOLICITUDINGRESO', false);
    }

    ngOnInit() {
        // Primero asignar componentes antes de iniciar
        this.componentebpm = this.bpmDatosComponent;
        this.componentebpm.componenteprincipal = this.solicitudComponent;
        this.componentebpm.esdocsporproducto = true;
        this.rqMantenimiento.BPMALIASREGISTRO = this.solicitudComponent.alias;

        this.componentehijo = this;
        super.init(this.formFiltros, this.route);
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
        this.mcampos.csolicitud = 0;
    }

    selectRegistro(registro: any) {
        // No existe para el padre
    }

    crearNuevo() {
        // No existe para el padre
    }

    actualizar() {
        // No existe para el padre
    }

    eliminar() {
        // No existe para el padre
    }

    cancelar() {
        // No existe para el padre
    }

    // Inicia CONSULTA *********************
    public consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta() {
        this.fijarFiltrosConsulta();
        // Consulta datos.

        const conSol = this.solicitudComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.solicitudComponent.alias, conSol);

        const consultaSoliAdicional = this.tarjetaAdicionalComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.tarjetaAdicionalComponent.alias, consultaSoliAdicional);
    }

    private fijarFiltrosConsulta() {
        // El componente de BPM llena la variable mfiltros del componenteprincipal
        this.csolicitud = this.mfiltros.pk;
        this.mcampos.csolicitud = this.mfiltros.pk;
        this.solicitudComponent.mfiltros.pk = this.csolicitud;
        this.solicitudComponent.mfiltros.cpersona = this.registro.cpersona;
        this.solicitudComponent.fijarFiltrosConsulta();

        this.tarjetaAdicionalComponent.mfiltros.pk_csolicitud = this.mcampos.csolicitud;
        this.tarjetaAdicionalComponent.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        return this.solicitudComponent.validaFiltrosRequeridos();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.solicitudComponent.postQuery(resp);
        this.tarjetaAdicionalComponent.postQuery(resp);

        if (!this.estaVacio(resp.TTCRSOLICITUD)) {
            this.mcampos.cpersona = resp.TTCRSOLICITUD.cpersona;
            this.mcampos.identificacion = resp.TTCRSOLICITUD.mdatos.identificacion;
            this.mcampos.npersona = resp.TTCRSOLICITUD.mdatos.npersona;
            this.tarjetaAdicionalComponent.mcampos.csolicitud = resp.TTCRSOLICITUD.pk;
        }

        if (this.csolicitud !== 0) {
            this.editable = false;
        }
        this.solicitudComponent.mfiltros.cpersona = this.mcampos.cpersona;
        this.datosGeneralesComponent.mfiltros.cpersona = this.mcampos.cpersona;

        // Llenar datos de producto para los documentos y consultar documentos
        this.componentebpm.componentedocs.mfiltros.cmoduloproducto = this.solicitudComponent.registro.cmodulo;
        this.componentebpm.componentedocs.mfiltros.cproducto = this.solicitudComponent.registro.cproducto;
        this.componentebpm.componentedocs.mfiltros.ctipoproducto = this.solicitudComponent.registro.ctipoproducto;
        this.componentebpm.componentedocs.consultar();

    }

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        if (this.tran === '120' && this.mcampos.csolicitud === undefined) {
            super.mostrarMensajeError('INGRESE SOLICITUD A APROBAR');
            return;
        }
        if (!this.estaVacio(this.mcampos.csolicitud)) {
            this.rqMantenimiento.csolicitud = this.mcampos.csolicitud;
        }
        if (this.solicitudComponent.registro.cfrecuecia === 0) {
            this.rqMantenimiento.plazo = this.solicitudComponent.mcampos.plazo;
        }

        super.addMantenimientoPorAlias(this.solicitudComponent.alias, this.solicitudComponent.getMantenimiento(1));
        super.addMantenimientoPorAlias(this.tarjetaAdicionalComponent.alias, this.tarjetaAdicionalComponent.getMantenimiento(2));
        super.grabar({ baseurl: environment.ZIMA_TRAMITES_API });
    }

    public crearDtoMantenimiento() {
        // No existe para el padre
    }

    validaGrabar() {
        return this.solicitudComponent.validaGrabar()
    }

    public postCommit(resp: any) {
        if (resp.od == 'OK') {
            this.mcampos.csolicitud = resp.csolicitud;
            this.csolicitud = resp.csolicitud;
        }

        this.solicitudComponent.postCommit(resp, this.getDtoMantenimiento(this.solicitudComponent.alias));
    }


    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 100;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

        const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
        consultaAgencia.cantidad = 500;
        this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);

        const consultaVincFam = super.crearConsulta('TperTipoVinculacion', 'Y', 't.nombre', {}, {});
        consultaVincFam.cantidad = 30;
        this.addConsultaCatalogos('VINFAMILIAR', consultaVincFam, this.tarjetaAdicionalComponent.ltipovinculacion, super.llenaListaCatalogo, 'pk');

        this.ejecutarConsultaCatalogos();
    }

    public llenarAgencia(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
        this.componentehijo.solicitudComponente.lagenciastotal = pListaResp;
    }

    public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
        componente.lagenciastotal = pListaResp;

        if (componente.lsucursales.length > 1) {
            componente.solicitudComponent.registro.csucursal = 99; // por defecto administracion central
            componente.fijarListaAgencias(componente.solicitudComponent.registro.csucursal, componente);
        }
    }

    fijarListaAgencias(csucursal: any, componente = null) {
        this.lagencias = [];

        for (const i in this.lagenciastotal) {
            if (this.lagenciastotal.hasOwnProperty(i)) {
                const reg: any = this.lagenciastotal[i];
                if (reg !== undefined && reg.value !== null && reg.pk.csucursal === Number(csucursal)) {
                    this.lagencias.push({ label: reg.nombre, value: reg.pk.cagencia });
                }
            }
        }
        if (componente === null) {
            this.solicitudComponent.registro.cagencia = this.lagencias[0].value;
        } else {
            componente.solicitudComponent.registro.cagencia = this.lagencias[0].value;
        }

    }

    descargarReportePagare(): void {
        // this.jasperpagare.nombreReporteJasper = '7/pagare.jasper';
        // this.jasperpagare.nombreArchivo = 'PAGARE_' + this.tcaroperacion.pk;

        // // Agregar parametros
        // this.jasperpagare.parametros.coperacion = this.tcaroperacion.pk;

        // this.jasperpagare.generaReporteCore();
    }

    descargarReporteAuthDebito(): void {
        // this.jasperauthdeb.nombreReporteJasper = '7/autorizacion_debito.jasper';
        // this.jasperauthdeb.nombreArchivo = 'AUTH_DEBITO_' + this.tcaroperacion.pk;

        // // Agregar parametros
        // this.jasperauthdeb.parametros.coperacion = this.tcaroperacion.pk;

        // this.jasperauthdeb.generaReporteCore();
    }

    descargarReporteAuthDonacion(): void {
        // this.jasperauthdon.nombreReporteJasper = '7/autorizacion_donacion.jasper';
        // this.jasperauthdon.nombreArchivo = 'AUTH_DONACION_' + this.tcaroperacion.pk;

        // // Agregar parametros
        // this.jasperauthdon.parametros.coperacion = this.tcaroperacion.pk;

        // this.jasperauthdon.generaReporteCore();
    }


}
