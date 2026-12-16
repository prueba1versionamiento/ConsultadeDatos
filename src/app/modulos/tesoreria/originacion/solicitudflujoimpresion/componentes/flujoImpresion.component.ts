import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { DatosGeneralesComponent } from '../../aprobarinversion/tab/datosgenerales/componentes/_datosGenerales.component';
import { SolicitudComponent } from '../../aprobarinversion/tab/datosgenerales/componentes/_solicitud.component';
import { TablaAmortizacionComponent } from '../../aprobarinversion/tab/tablaamortizacion/componentes/_tablaAmortizacion.component';
import { ConfirmationService, SelectItem } from 'primeng/api';
import { environment } from 'src/environments/environment';
import { TramiteDatosComponent } from '@cima/modulos/bpm/util/tramitedatos/componentes/tramiteDatos.component';
import { DocsTbpmTramitesComponent } from '@cima/modulos/documentos/util/docstbpmtramites/componentes/docsTbpmTramites.component';
import { PdfViewerModule } from 'ng2-pdf-viewer';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-flujo-impresion',
    templateUrl: 'flujoImpresion.html',
    standalone: true,
    imports: [SharedModule, TramiteDatosComponent, PdfViewerModule, DocsTbpmTramitesComponent, SolicitudComponent, DatosGeneralesComponent, TablaAmortizacionComponent],
})
export class FlujoImpresionComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(DatosGeneralesComponent, { static: true })
    datosGeneralesComponent: DatosGeneralesComponent;

    @ViewChild(SolicitudComponent, { static: true })
    solicitudComponent: SolicitudComponent;

    @ViewChild(TablaAmortizacionComponent, { static: false })
    tablaAmortizacionComponent: TablaAmortizacionComponent;

    @ViewChild(TramiteDatosComponent, { static: true })
    tramiteDatosComponent: TramiteDatosComponent;

    @ViewChild(DocsTbpmTramitesComponent, { static: false })
    docsTbpmTramitesComponent: DocsTbpmTramitesComponent;

    public listasnegras: any = [];

    private csolicitud = 0;
    public lagencias: SelectItem[] = [{ label: '...', value: null }];
    public lagenciastotal: any = [];
    public lsucursales: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService, public route: ActivatedRoute, private confirmationService: ConfirmationService) {
        super(router, appService, 'ABSTRACT', 'CREASOLICITUDINGRESOtesoreria', false);
    }

    ngOnInit() {
        // Primero asignar componentes antes de iniciar
        // this.componentebpm = this.bpmDatosComponent;
        // this.componentebpm.componenteprincipal = this.solicitudComponent;
        // this.componentebpm.esdocsporproducto = true;
        // this.rqMantenimiento.BPMALIASREGISTRO = this.solicitudComponent.alias;

        this.componentehijo = this;
        super.init(this.formFiltros, this.route);
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
        this.tramiteDatosComponent.initTramite(this.route, this.componentehijo, this.solicitudComponent);
        this.componentehijo.componenteprincipal = this.tramiteDatosComponent;

        this.datosGeneralesComponent.lovOperacionVista.buscarporcuenta = false;
        this.datosGeneralesComponent.lovOperacionVista.mostrardatos = false;
        this.solicitudComponent.consultarCatalogos();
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
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta() {
        this.fijarFiltrosConsulta();
        // Consulta datos.

        const conSol = this.solicitudComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.solicitudComponent.alias, conSol);
    }

    private fijarFiltrosConsulta() {
        this.csolicitud = this.mfiltros.pk;
        this.solicitudComponent.mfiltros.pk = this.csolicitud;
        this.solicitudComponent.fijarFiltrosConsulta();

        this.tablaAmortizacionComponent.mcampos.csolicitud = this.csolicitud;
        this.tablaAmortizacionComponent.mfiltros.pk_csolicitud = this.csolicitud;
        this.tablaAmortizacionComponent.fijarFiltrosConsulta();
        this.tablaAmortizacionComponent.consultar();

        this.docsTbpmTramitesComponent.csolicitud = this.csolicitud;
        this.docsTbpmTramitesComponent.consultar();
    }

    validaFiltrosConsulta(): boolean {
        return this.solicitudComponent.validaFiltrosRequeridos();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.solicitudComponent.postQuery(resp);

        this.tablaAmortizacionComponent.consultar();

        if (this.csolicitud !== 0) {
            this.editable = false;
        }

        this.solicitudComponent.mfiltros.cpersona = this.solicitudComponent.registro.cpersona;

        // Llenar datos de producto para los documentos y consultar documentos
        this.tramiteDatosComponent.initDocumentosRequisitos(this.solicitudComponent);

    }

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.ctransaccion = this.tran; // Fija la transaccion original para aprobar la solicitud.

        if (!this.estaVacio(this.csolicitud)) {
            this.rqMantenimiento.csolicitud = this.csolicitud;
        }

        this.rqMantenimiento.monto = this.solicitudComponent.registro.monto;
        super.addMantenimientoPorAlias(this.solicitudComponent.alias, this.solicitudComponent.getMantenimiento(1));
        this.rqMantenimiento = this.tramiteDatosComponent.previoGrabarTramite(this.rqMantenimiento);
        super.grabar({ baseurl: environment.ZIMA_TRAMITES_API });
    }

    regenerarPlazoFijo(): void {
        if (this.estaVacio(this.csolicitud)) {
            return;
        }
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento['CODMODULOORIGEN'] = this.mod;
        this.rqMantenimiento['CODTRANSACCIONORIGEN'] = this.tran;
        this.rqMantenimiento.cmodulo = 6;
        this.rqMantenimiento.ctransaccion = 100;  // para hacer la simulacion y grabar el cambio de tasa.
        this.rqMantenimiento.csolicitud = this.csolicitud;

        super.addMantenimientoPorAlias(this.solicitudComponent.alias, this.solicitudComponent.getMantenimiento(1));

        super.grabar();
    }

    public crearDtoMantenimiento() {
        // No existe para el padre
    }

    validaGrabar() {
        if (this.solicitudComponent.registro.valornominal === undefined || this.solicitudComponent.registro.valornominal < 0) {
            this.mostrarMensajeError('INGRESE MONTO A INVERTIR');
            return false;
        }
        return this.solicitudComponent.validaGrabar();
    }

    public postCommit(resp: any) {
        if (!this.estaVacio(this.rqMantenimiento.ctransaccion) && this.rqMantenimiento.ctransaccion === 100) {
            this.grabo = false;
            this.tablaAmortizacionComponent.postQuery(resp);
        }
        this.solicitudComponent.postCommit(resp, this.getDtoMantenimiento(this.solicitudComponent.alias));
        this.tramiteDatosComponent.procesarPostCommit(resp);
    }



    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 100;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

        const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
        consultaAgencia.cantidad = 500;
        this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);

        const consultaTipoInversion = super.crearConsulta('TtesTiposInstrumento', 'Y', 't.nombre', { 'activo': 1 }, {});
        consultaTipoInversion.cantidad = 50;
        this.addConsultaCatalogos('TIPOINSTRUMENTO', consultaTipoInversion, this.solicitudComponent.ltipoinversion, super.llenaListaCatalogo, 'pk');

        const consultaEstadoTitulo = super.crearConsulta('TtesEstadoTitulo', 'Y', 't.nombre', { 'activo': 1 }, {});
        consultaEstadoTitulo.cantidad = 50;
        this.addConsultaCatalogos('ESTADOTITULO', consultaEstadoTitulo, this.solicitudComponent.lestadotitulo, super.llenaListaCatalogo, 'pk');



        this.ejecutarConsultaCatalogos();
    }

    public llenarTipoProducto(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
        this.componentehijo.solicitudComponent.ltipoproductototal = pListaResp;
    }

    postQueryCatalogos(resp) {

    }
    public llenarAgencia(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
        this.componentehijo.solicitudComponente.lagenciastotal = pListaResp;
    }

    public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
        componente.lagenciastotal = pListaResp;

        if (componente.lsucursales.length > 1) {
            componente.solicitudComponent.registro.csucursal = componente.appService.dtoServicios.mradicacion.csucursal;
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

    public cargarparametrosdescarga(tdoctiporegistro: any) {
        //CARGAR DATOS PRINCIPALES PARA EL COMPONENTE
        this.docsTbpmTramitesComponent.coperacion = this.solicitudComponent.registro.isin;
        this.docsTbpmTramitesComponent.docdigital = this.solicitudComponent.registro.firmadigital
        switch (tdoctiporegistro.mdatos.cdocumentoparam) {
            case 1:
                this.descargarReporteGeneracion(tdoctiporegistro);
                break;
            default:
                let mensaje = `MÉTODO PARA DESCARGAR: ${tdoctiporegistro.mdatos.ntipodocumento} NO DEFINIDO`
                this.mostrarMensajeError(mensaje);
                break;
        }
    }

    public ejecutarCargaReporte(parametrosreporte: any = {}, tdoctiporegistro: number, creporte: string, rutas: any) {
        this.docsTbpmTramitesComponent.ejecutarMantenimientoReporte(parametrosreporte, tdoctiporegistro, creporte, rutas);
    }


    public descargarReporteGeneracion(tdoctiporegistro: any) {

        if (this.estaVacio(this.solicitudComponent.registro.isin)) {
            return this.mostrarMensajeError('FALTA EL VALOR DEL NUMERO DE INVERSION')
        }

        //todos los parametros del reporte
        let parametrosreporte: any = {}
        parametrosreporte.cdocumentoparam = tdoctiporegistro.mdatos.cdocumentoparam;
        parametrosreporte.nombreArchivo = 'APERTURA_INVERSION_' + this.solicitudComponent.registro.isin;
        parametrosreporte.coperacion = this.solicitudComponent.registro.isin;
        let creporte = '11/aperturaInversion.jasper';

        this.ejecutarCargaReporte(parametrosreporte, tdoctiporegistro, creporte, this.inicializarRutas(this.solicitudComponent.registro.isin));
    }

    inicializarRutas(coperacion: any) {
        return {
            anio: String(this.anioactual),
            mes: String(this.mesactual),
            sucursal: String(this.appService.dtoServicios.mradicacion.csucursal),
            coperacion: String(coperacion)
        };
    }

}
