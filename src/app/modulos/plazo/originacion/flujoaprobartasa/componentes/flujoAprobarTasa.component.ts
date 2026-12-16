import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';

import { DatosGeneralesComponent } from '../tab/datosgenerales/componentes/_datosGenerales.component';
import { SolicitudComponent } from '../tab/datosgenerales/componentes/_solicitud.component';
import { DebitosComponent } from '../tab/datosgenerales/componentes/_debitos.component';
import { FormaPagoComponent } from '../tab/formapago/componentes/_formaPago.component';
import { PersonasRelacionComponent } from '../tab/personasrelacion/componentes/_personasRelacion.component';
import { TablaAmortizacionComponent } from '../tab/tablaamortizacion/componentes/_tablaAmortizacion.component';
import { ConfirmationService } from 'primeng/api';
import { FirmantesComponent } from '../tab/firmantes/componentes/_firmantes.component';
import { environment } from 'src/environments/environment';
import { TramiteDatosComponent } from '@cima/modulos/bpm/util/tramitedatos/componentes/tramiteDatos.component';
import { ValidacionListasNegrasComponent } from '@cima/util/shared/componentes/validacionListasNegras.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
    selector: 'app-aprobar-tasa',
    templateUrl: 'flujoAprobarTasa.html',
    standalone: true,
    imports: [SharedModule, TramiteDatosComponent, SolicitudComponent, DebitosComponent, DatosGeneralesComponent, TablaAmortizacionComponent, PersonasRelacionComponent, FormaPagoComponent, FirmantesComponent]

})
export class FlujoAprobarTasaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(DatosGeneralesComponent, { static: true })
    datosGeneralesComponent: DatosGeneralesComponent;

    @ViewChild(SolicitudComponent, { static: true })
    solicitudComponent: SolicitudComponent;

    @ViewChild(DebitosComponent, { static: true })
    debitosComponent: DebitosComponent;

    @ViewChild(TablaAmortizacionComponent, { static: false })
    tablaAmortizacionComponent: TablaAmortizacionComponent;

    @ViewChild(FormaPagoComponent, { static: false })
    formapago: FormaPagoComponent;

    @ViewChild(PersonasRelacionComponent, { static: true })
    personasRelacionComponent: PersonasRelacionComponent;

    @ViewChild(FirmantesComponent, { static: true })
    firmantes: FirmantesComponent;

    @ViewChild(TramiteDatosComponent, { static: true })
    tramiteDatosComponent: TramiteDatosComponent;

    @ViewChild(ValidacionListasNegrasComponent, { static: true })
    private validalistasnegras: ValidacionListasNegrasComponent;

    notienedpf = false;

    public listasnegras: any = [];

    private csolicitud = 0;

    constructor(router: Router, appService: AppService, public route: ActivatedRoute, private confirmationService: ConfirmationService) {
        super(router, appService, 'ABSTRACT', 'CREASOLICITUDINGRESO', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        // Primero asignar componentes antes de iniciar
        // this.componentebpm = this.bpmDatosComponent;
        // this.componentebpm.componenteprincipal = this.solicitudComponent;
        // this.componentebpm.esdocsporproducto = true;
        // this.rqMantenimiento.BPMALIASREGISTRO = this.solicitudComponent.alias;

        super.init(this.formFiltros, this.route);
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
        this.tramiteDatosComponent.initTramite(this.route, this.componentehijo, this.solicitudComponent);
        this.componentehijo.componenteprincipal = this.tramiteDatosComponent;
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
        const consultapdf = super.crearConsulta("  TplaOperacion  ", 'Y', 't.csolicitud', null, {
            "t.cpersona  ": " in (select s.cpersona from TplaSolicitud s where s.pk= " + this.csolicitud + ")"
        });
        this.addConsultaPorAlias("PDFANTERIORES", consultapdf);

        const consultatieneBoletos = super.crearConsulta("  TvisSorteoBoleto  ", 'Y', 't.coperacion', null, {
            "t.pk.cpersona  ": " in (select s.cpersona from TplaSolicitud s where s.pk= " + this.csolicitud + ")"
        });
        this.addConsultaPorAlias("PDFTIENEBOLETOS", consultatieneBoletos)

        /*** consulta de parametros de si tiene depf anteriores */
        const conSol = this.solicitudComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.solicitudComponent.alias, conSol);

        const conPerRelacion = this.personasRelacionComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personasRelacionComponent.alias, conPerRelacion);

        const conFormaPago = this.formapago.crearDtoConsulta();
        this.addConsultaPorAlias(this.formapago.alias, conFormaPago);

        const conDebito = this.debitosComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.debitosComponent.alias, conDebito);

        const conFirmantes = this.firmantes.crearDtoConsulta();
        this.addConsultaPorAlias(this.firmantes.alias, conFirmantes);

    }

    private fijarFiltrosConsulta() {
        this.csolicitud = this.mfiltros.pk;
        this.solicitudComponent.mfiltros.pk = this.csolicitud;
        this.solicitudComponent.fijarFiltrosConsulta();

        this.debitosComponent.mfiltros.pk_csolicitud = this.csolicitud;
        this.debitosComponent.fijarFiltrosConsulta();

        this.formapago.mfiltros.pk_csolicitud = this.csolicitud;
        this.formapago.fijarFiltrosConsulta();

        this.personasRelacionComponent.mfiltros.pk_csolicitud = this.csolicitud;
        this.personasRelacionComponent.fijarFiltrosConsulta();

        this.firmantes.mfiltros.pk_csolicitud = this.csolicitud;
        this.firmantes.fijarFiltrosConsulta();

        this.tablaAmortizacionComponent.mcampos.csolicitud = this.csolicitud;
        this.tablaAmortizacionComponent.mfiltros.pk_csolicitud = this.csolicitud;
        this.tablaAmortizacionComponent.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        return this.solicitudComponent.validaFiltrosRequeridos() && this.debitosComponent.validaFiltrosRequeridos()
            && this.formapago.validaFiltrosRequeridos() && this.personasRelacionComponent.validaFiltrosRequeridos() && this.firmantes.validaFiltrosRequeridos();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.solicitudComponent.postQuery(resp);
        this.debitosComponent.postQuery(resp);
        this.formapago.postQuery(resp);
        this.personasRelacionComponent.postQuery(resp);
        this.firmantes.postQuery(resp);

        this.tablaAmortizacionComponent.consultar();

        if (this.csolicitud !== 0) {
            this.editable = false;
        }

        this.solicitudComponent.mfiltros.cpersona = this.solicitudComponent.registro.cpersona;
        this.debitosComponent.mcampos.cpersona = this.solicitudComponent.registro.cpersona;
        this.formapago.mcampos.cpersona = this.solicitudComponent.registro.cpersona;
        this.personasRelacionComponent.mcampos.cpersona = this.solicitudComponent.registro.cpersona;
        this.firmantes.mcampos.cpersona = this.solicitudComponent.registro.cpersona;

        // Llenar datos de producto para los documentos y consultar documentos
        this.tramiteDatosComponent.initDocumentosRequisitos(this.solicitudComponent);

        /* if (resp.PDFANTERIORES != undefined) {
             if (resp.PDFANTERIORES.length > 0) {
                 if (resp.PDFTIENEBOLETOS.length > 0) {
                     this.notienedpf = false;
                 } else {
                     this.notienedpf = true;
                 }
             }
             else {
                 if (resp.PDFTIENEBOLETOS.length > 0) {
                     this.notienedpf = false;
                 } else {
                     this.notienedpf = true;
                 }
             }
         }*/
    }

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.ctransaccion = this.tran; // Fija la transaccion original para aprobar la solicitud.

        if (!this.estaVacio(this.csolicitud)) {
            this.rqMantenimiento.csolicitud = this.csolicitud;
        }
        if (this.notienedpf) {
            if (this.rqMantenimiento.aceptosorteo == undefined || !this.rqMantenimiento.aceptosorteo) {
                this.mostrarMensajeError("DEBE ACEPTAR EL DÉBITO POR SORTEO")
                return;
            }
        }
        this.rqMantenimiento.aplicaboleto = this.notienedpf;
        this.rqMantenimiento.monto = this.solicitudComponent.registro.monto;
        super.addMantenimientoPorAlias(this.solicitudComponent.alias, this.solicitudComponent.getMantenimiento(1));

        // Para Tramite y documentos del tramite
        this.rqMantenimiento = this.tramiteDatosComponent.previoGrabarTramite(this.rqMantenimiento);
        //this.componentedocs = this.tramiteDatosComponent.getComponenteDocumentos();
        if (!this.tramiteDatosComponent.getValidarRequisitos(this.componentehijo, this.rqMantenimiento)) {
            return;
        }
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
        super.addMantenimientoPorAlias(this.debitosComponent.alias, this.debitosComponent.getMantenimiento(3));
        super.addMantenimientoPorAlias(this.formapago.alias, this.formapago.getMantenimiento(4));
        super.addMantenimientoPorAlias(this.personasRelacionComponent.alias, this.personasRelacionComponent.getMantenimiento(5));
        super.addMantenimientoPorAlias(this.firmantes.alias, this.firmantes.getMantenimiento(4));
        super.grabar();
    }

    public crearDtoMantenimiento() {
        // No existe para el padre
    }

    validaGrabar() {
        if (this.solicitudComponent.registro.monto === undefined || this.solicitudComponent.registro.monto < 0) {
            this.mostrarMensajeError('INGRESE MONTO A INVERTIR');
            return false;
        }

        if (!this.formapago.ingresoFormaPago()) {
            this.mostrarMensajeError('INGRESE FORMA DE PAGO');
            return false;
        }

        if (this.tran !== 123 && this.solicitudComponent.registro.monto >= 5000 && this.estaVacio(this.solicitudComponent.registro.origenfondos)) {
            this.mostrarMensajeError('ORIGEN DE FONDOS REQUERIDO');
            return false;
        }

        return this.solicitudComponent.validaGrabar() && this.debitosComponent.validaGrabar()
            && this.formapago.validaGrabar() && this.personasRelacionComponent.validaGrabar() && this.firmantes.validaGrabar();
    }

    public postCommit(resp: any) {
        if (!this.estaVacio(this.rqMantenimiento.ctransaccion) && this.rqMantenimiento.ctransaccion === 100) {
            this.grabo = false;
            this.tablaAmortizacionComponent.postQuery(resp);
        }
        this.solicitudComponent.postCommit(resp, this.getDtoMantenimiento(this.solicitudComponent.alias));
        this.debitosComponent.postCommit(resp, this.getDtoMantenimiento(this.debitosComponent.alias));
        this.formapago.postCommit(resp, this.getDtoMantenimiento(this.formapago.alias));
        this.personasRelacionComponent.postCommit(resp, this.getDtoMantenimiento(this.personasRelacionComponent.alias));
        this.firmantes.postCommit(resp, this.getDtoMantenimiento(this.firmantes.alias));

        this.listasnegras = [];
        if (!this.estaVacio(resp.LISTASNEGRAS)) {
            this.listasnegras = resp.LISTASNEGRAS;
            this.validalistasnegras.validarlistas(resp);
        }
        this.tramiteDatosComponent.procesarPostCommit(resp);
    }

    registrarVerificacionListasNegras(event: any): void {
        this.lmantenimiento = [];
        super.addMantenimientoPorAlias(this.personasRelacionComponent.alias, this.personasRelacionComponent.getMantenimiento(5));

        this.rqMantenimiento.cmodulo = 6;
        this.rqMantenimiento.ctransaccion = 115;
        this.rqMantenimiento.cpersona = this.mcampos.cpersona;

        this.validalistasnegras.cargarMantenimiento(event, this.rqMantenimiento);
        super.grabar();
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const mfiltrosProd: any = { 'pk_cmodulo': 6 };
        const consultaProd = super.crearConsulta('TgenProducto', 'Y', 't.nombre', mfiltrosProd, {});
        consultaProd.cantidad = 100;
        this.addConsultaCatalogos('PRODUCTO', consultaProd, this.solicitudComponent.lproducto, super.llenaListaCatalogo, 'pk.cproducto');

        const mfiltrosTipoProd: any = { 'pk_cmodulo': 6 };
        const consultaTipoProd = super.crearConsulta('TgenTipoProducto', 'Y', 't.nombre', mfiltrosTipoProd, {});
        consultaTipoProd.cantidad = 100;
        this.addConsultaCatalogos('TIPOPRODUCTO', consultaTipoProd, this.solicitudComponent.lproducto, this.llenarTipoProducto, '', this.componentehijo);

        const consultaFrec = super.crearConsulta('TgenFrecuencia', 'Y', 't.nombre', {}, {});
        consultaFrec.cantidad = 100;
        this.addConsultaCatalogos('FRECUENCIAS', consultaFrec, this.solicitudComponent.lfrecuenciainteres, super.llenaListaCatalogo, 'pk');

        const consultaTipoTamortizacion = super.crearConsulta('TplaTipoTablaAmortizacion', 'Y', 't.nombre', {}, {});
        consultaTipoTamortizacion.cantidad = 100;
        this.addConsultaCatalogos('TIPOTABLAAMORTIZACION', consultaTipoTamortizacion, this.solicitudComponent.ltablaamortizacion, super.llenaListaCatalogo, 'pk');

        const consultaBaseCalculo = super.crearConsulta('TgenBaseCalculo', 'Y', 't.nombre', {}, {});
        consultaBaseCalculo.cantidad = 100;
        this.addConsultaCatalogos('BASECALCULO', consultaBaseCalculo, this.solicitudComponent.lbasecalculo, super.llenaListaCatalogo, 'pk');

        const consultaRel = super.crearConsulta('TplaRelacionPersona', 'Y', 't.nombre', {}, {});
        consultaRel.cantidad = 100;
        this.addConsultaCatalogos('PERSONASRELACION', consultaRel, this.personasRelacionComponent.lrelacion, super.llenaListaCatalogo, 'pk');

        this.ejecutarConsultaCatalogos();
    }

    public llenarTipoProducto(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
        this.componentehijo.solicitudComponent.ltipoproductototal = pListaResp;
    }

    postQueryCatalogos(resp) {
        if (resp.FRECUENCIAS) {
            this.solicitudComponent.lfrecuencias = resp.FRECUENCIAS;
        }
    }
}
