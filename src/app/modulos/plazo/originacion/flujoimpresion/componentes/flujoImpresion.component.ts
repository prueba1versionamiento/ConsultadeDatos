import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';

import { DatosGeneralesComponent } from '../tab/datosgenerales/componentes/_datosGenerales.component';
import { PremioComponent } from './../../../premio/componentes/premio.component';
import { SolicitudComponent } from '../tab/datosgenerales/componentes/_solicitud.component';
import { DebitosComponent } from '../tab/datosgenerales/componentes/_debitos.component';
import { FormaPagoComponent } from '../tab/formapago/componentes/_formaPago.component';
import { PersonasRelacionComponent } from '../tab/personasrelacion/componentes/_personasRelacion.component';
import { TablaAmortizacionComponent } from '../tab/tablaamortizacion/componentes/_tablaAmortizacion.component';
import { DocsTransaccionComponent } from '@cima/modulos/documentos/util/docstransaccion/componentes/docsTransaccion.component';
import { environment } from 'src/environments/environment';
import { TramiteDatosComponent } from '@cima/modulos/bpm/util/tramitedatos/componentes/tramiteDatos.component';
import { DocsTramitesComponent } from '@cima/modulos/documentos/util/docstramites/componentes/docsTramites.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../../util/componentes/jasper/jasper.module';
import { DocsTransaccionModule } from '@cima/modulos/documentos/util/docstransaccion/docsTransaccion.module';
import { TreeTableModule } from 'primeng/treetable';
import { DocsTramitesModule } from '@cima/modulos/documentos/util/docstramites/docsTramites.module';

@Component({
    selector: 'app-aprobar-tasa',
    templateUrl: 'flujoImpresion.html',
    standalone: true,
    imports: [SharedModule, TreeTableModule, TramiteDatosComponent, JasperModule, DocsTransaccionModule, PremioComponent, DocsTramitesModule, FormaPagoComponent, PersonasRelacionComponent,
        TablaAmortizacionComponent, SolicitudComponent, DatosGeneralesComponent, DebitosComponent]
})
export class FlujoImpresionComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(DatosGeneralesComponent, { static: true })
    datosGeneralesComponent: DatosGeneralesComponent;

    @ViewChild(SolicitudComponent, { static: true })
    solicitudComponent: SolicitudComponent;

    @ViewChild(PremioComponent, { static: false })
    premioComponent: PremioComponent;

    @ViewChild(DebitosComponent, { static: true })
    debitosComponent: DebitosComponent;

    @ViewChild(TablaAmortizacionComponent, { static: false })
    tablaAmortizacionComponent: TablaAmortizacionComponent;

    @ViewChild(FormaPagoComponent, { static: false })
    formapago: FormaPagoComponent;

    @ViewChild(PersonasRelacionComponent, { static: false })
    personasRelacionComponent: PersonasRelacionComponent;

    @ViewChild(TramiteDatosComponent, { static: true })
    tramiteDatosComponent: TramiteDatosComponent;

    @ViewChild(DocsTransaccionComponent, { static: true })
    docsportransaccion: DocsTransaccionComponent;

    @ViewChild('tblapagos', { static: false })
    public jasper: JasperComponent;

    @ViewChild('certdep', { static: false })
    public jasperpagare: JasperComponent;

    @ViewChild('fiscal', { static: false })
    public fiscal: JasperComponent;

    @ViewChild('lavado', { static: false })
    public lavado: JasperComponent;

    @ViewChild('transferencia', { static: false })
    public jaspertransferencia: JasperComponent;

    @ViewChild('boletos', { static: false })
    public jasperboleto: JasperComponent;

    //Para manejar los nuevos reportes
    @ViewChild('reporteCRS', { static: false })
    public reporteCRS: DocsTramitesComponent;

    @ViewChild('tablapagos', { static: false })
    public tablapagos: DocsTramitesComponent;

    @ViewChild('certdeposito', { static: false })
    public certdeposito: DocsTramitesComponent;

    @ViewChild('especieFiscal', { static: false })
    public especieFiscal: DocsTramitesComponent;

    @ViewChild('licitudComponente', { static: false })
    public licitudComponente: DocsTramitesComponent;

    @ViewChild('boletosComponente', { static: false })
    public boletosComponente: DocsTramitesComponent;

    private csolicitud = 0;

    private tplaoperacion = null;
    public montoPDF: number = 0;
    public montoPDFAnteriores: number = 0;
    private secuenciaDocumentoLicitud = 0;
    public fechaReporteLicitudActualizado = 0;
    mostrarLicitudFondos = false;

    public todosestados = true;
    aplicaPremio = false;
    impresoLicitudFondos = false;
    mostrarBotonPremio = false;
    mostrararAdvertenciaPremio = false;
    porcentajePremioReal = 0;
    porcentajePremioAplicado = 0;
    public diaFacturaParametro;
    mostrararAdvertenciaFactura = false;
    mensajeFactura = "";
    mostrarimpresiondoc = false;
    esPersonaNatural = false;
    esPersonaJuridica = false;
    grabadolicitudFondos = false
    tieneBoletos = false;

    //Nombre del producto
    nproducto: string = null;
    cdocumentotareaTablaP: number = 5;
    cdocumentotareaLicitud: number = 6;
    cdocumentotareaCRS: number = 7;
    cdocumentotareaTransfe: number = 8;
    cdocumentotareaPoliza: number = 9;
    cdocumentotareaEspecie: number = 10;
    cdocumentotareaBoleto: number = 11;
    esplazo: boolean = true;

    coperacionDocs: number = null;

    //PARAMETRO QUE INDICA EL PORCENTAJE DE COMPRESION DEL PDF
    porcentajeCompresion: string = null;

    constructor(router: Router, appService: AppService, public route: ActivatedRoute) {
        super(router, appService, 'ABSTRACT', 'CREASOLICITUDINGRESO', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        // Primero asignar componentes antes de iniciar
        // this.componentebpm = this.bpmDatosComponent;
        // this.componentebpm.componenteprincipal = this.solicitudComponent;
        // this.componentebpm.esdocsporproducto = true;
        // this.rqMantenimiento.BPMALIASREGISTRO = this.solicitudComponent.alias;

        this.mostrarLicitudFondos = false;
        this.impresoLicitudFondos = false;
        this.mostrarBotonPremio = false;
        this.componentehijo = this;
        super.init(this.formFiltros, this.route);
        this.consultarCatalogos();

        // documentos
        this.componentedocs = this.docsportransaccion;
        this.componentedocs.cmodulodocs = 6;
        this.componentedocs.ctransacciondocs = 40;
        this.consultaTablaPremios();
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

        const conSol = this.solicitudComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.solicitudComponent.alias, conSol);

        const conPerRelacion = this.personasRelacionComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personasRelacionComponent.alias, conPerRelacion);

        const conFormaPago = this.formapago.crearDtoConsulta();
        this.addConsultaPorAlias(this.formapago.alias, conFormaPago);

        const conDebito = this.debitosComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.debitosComponent.alias, conDebito);

        const mfiltrosoperacion = {};
        mfiltrosoperacion['csolicitud'] = this.mfiltros.pk;
        const consultaOpe = super.crearConsulta('TplaOperacion', 'N', 't.pk', mfiltrosoperacion, null);
        consultaOpe.addSubquery('TgenFrecuencia', 'nombre', 'nfrecuencia', 'i.pk = t.cfrecuecia');
        this.addConsultaPorAlias('TPLAOPERACION', consultaOpe);

        const mfiltrosoperacionLicitud = {
            "t.numerolicitud =": "tp.pk",
            "tp.csolicitud =": this.mfiltros.pk
        };
        const consultaLicitud = super.crearConsulta('TplaOperacion tp, TgenLicitudFondos ', 'Y', 't.numerolicitud', null, mfiltrosoperacionLicitud);
        this.addConsultaPorAlias('LICITUDFONDO', consultaLicitud);


        const mfiltroparametros = {};
        mfiltroparametros['pk.codigo'] = 'MONTOMAXIMOLAVADOACTIOS';
        const consultaParamMontoMaximo = super.crearConsulta('TgenParametros', 'N', 't.pk', mfiltroparametros, null);
        this.addConsultaPorAlias('TGENPARAMETROS', consultaParamMontoMaximo);

        const mfiltroparametrosPremioTiempo = {};
        mfiltroparametrosPremioTiempo['pk.codigo'] = 'TIEMPOMINIMOPREMIO';
        const consultaParamPremioTiempo = super.crearConsulta('TplaParametros', 'N', 't.pk', mfiltroparametrosPremioTiempo, null);
        this.addConsultaPorAlias('TPLAPARAMETROSPREMIOTIEMPO', consultaParamPremioTiempo);

        const mfiltroparametrosPremioMonto = {};
        mfiltroparametrosPremioMonto['pk.codigo'] = 'MONTOMINIMOPREMIO';
        const consultaParamPremioMonto = super.crearConsulta('TplaParametros', 'N', 't.pk', mfiltroparametrosPremioMonto, null);
        this.addConsultaPorAlias('TPLAPARAMETROSPREMIOMONTO', consultaParamPremioMonto);

        const mfiltroparametrosPremioPorcentaje = {};
        mfiltroparametrosPremioPorcentaje['pk.codigo'] = 'PORCENTAJEPREMIO';
        const consultaParamPremioPorcentaje = super.crearConsulta('TplaParametros', 'N', 't.pk', mfiltroparametrosPremioPorcentaje, null);
        this.addConsultaPorAlias('TPLAPARAMETROSPREMIOPORCENTAJE', consultaParamPremioPorcentaje);

        const mfiltroparametrosDiaMaximoFactura = {};
        mfiltroparametrosDiaMaximoFactura['pk.codigo'] = 'DIA_MAXIMO_FACTURA_PREMIO';
        const consultaParamDiaMaximoFactura = super.crearConsulta('TplaParametros', 'N', 't.pk', mfiltroparametrosDiaMaximoFactura, null);
        this.addConsultaPorAlias('TPLAPARDIAMAXIMOFACTURA', consultaParamDiaMaximoFactura);

        const mfiltroEspecialBoleto = {
            "t.coperacionexterno =": "tp.pk",
            "tp.csolicitud = ": this.csolicitud
        }

        const consultaboletos = super.crearConsulta('TplaOperacion tp, TvisSorteoBoleto', 'Y', 't.pk', null, mfiltroEspecialBoleto);
        this.addConsultaPorAlias('BOLETOS', consultaboletos);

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

        this.tablaAmortizacionComponent.mcampos.csolicitud = this.csolicitud;
        this.tablaAmortizacionComponent.mfiltros.pk_csolicitud = this.csolicitud;
        this.tablaAmortizacionComponent.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        return this.solicitudComponent.validaFiltrosRequeridos() && this.debitosComponent.validaFiltrosRequeridos()
            && this.formapago.validaFiltrosRequeridos() && this.personasRelacionComponent.validaFiltrosRequeridos();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.solicitudComponent.postQuery(resp);
        this.debitosComponent.postQuery(resp);
        this.formapago.postQuery(resp);
        this.personasRelacionComponent.postQuery(resp);
        this.tablaAmortizacionComponent.consultar();

        if (this.csolicitud !== 0) {
            this.editable = false;
        }

        this.debitosComponent.mcampos.cpersona = this.solicitudComponent.registro.cpersona;
        this.formapago.mcampos.cpersona = this.solicitudComponent.registro.cpersona;
        this.personasRelacionComponent.mcampos.cpersona = this.solicitudComponent.registro.cpersona;

        if (resp.cod === 'OK') {
            this.tplaoperacion = resp.TPLAOPERACION;

            let montomaximoPermitidoLavadoActivos = resp.TGENPARAMETROS.numero;
            let montoPlazoFijo = this.tplaoperacion.monto;
            this.mcampos.cestatus = resp.TPLAOPERACION.cestatus;
            this.mcampos.firmadigital = resp.TPLAOPERACION.firmadigital;

            if (((resp.TPLASOLICITUD.essolicitudnueva === undefined || resp.TPLASOLICITUD.essolicitudnueva === true) || resp.TPLASOLICITUD.renovacionconincremento === true) && montoPlazoFijo >= montomaximoPermitidoLavadoActivos) {
                this.mostrarLicitudFondos = true;
            }
            if (resp.TPLAOPERACION.cestatus == "VIG") {
                this.mostrarimpresiondoc = true;
            }

            if (resp.TPLASOLICITUD.mdatos.tipodepersona != undefined) {
                if (resp.TPLASOLICITUD.mdatos.tipodepersona == 'N') {
                    this.esPersonaNatural = true;
                }
                if (resp.TPLASOLICITUD.mdatos.tipodepersona == "J") {
                    this.esPersonaJuridica = true;
                }
            }
            montoPlazoFijo = this.tplaoperacion.monto;
            if (!this.estaVacio(this.tplaoperacion.renovacion) && this.tplaoperacion.renovacion > 0) {
                if (this.tplaoperacion.montodisminucionrenovacion === null) {
                    montoPlazoFijo = parseFloat((this.tplaoperacion.monto - this.montoPDFAnteriores).toFixed(2));
                } else {
                    montoPlazoFijo = this.tplaoperacion.renovacion;
                }
            }
            let montoPremio = resp.TPLAPARAMETROSPREMIOMONTO.numero;
            let tiempoPremio = resp.TPLAPARAMETROSPREMIOTIEMPO.numero;
            this.porcentajePremioReal = resp.TPLAPARAMETROSPREMIOPORCENTAJE.numero;

            if (montoPlazoFijo >= montoPremio && this.tplaoperacion.plazo >= tiempoPremio) {
                if (((resp.TPLASOLICITUD.essolicitudnueva === undefined || resp.TPLASOLICITUD.essolicitudnueva === true) || resp.TPLASOLICITUD.renovacionconincremento === true) && resp.TPLAOPERACION.cestatus == "VIG" && resp.TPLAOPERACION.cproducto != 2
                    && (resp.TPLASOLICITUD.estasadiferenciada == null || !resp.TPLASOLICITUD.estasadiferenciada)
                ) {
                    this.mostrararAdvertenciaPremio = true;
                    this.mostrarBotonPremio = true;
                }
                else {
                    if (resp.TPLAOPERACION.cestatus !== "VIG" && resp.TPLAOPERACION.cproducto != 2) {
                        this.mostrarMensajeError("LA OPERACIÓN NO ESTA EN ESTADO VIGENTE PARA APLICAR AL PREMIO");
                    }
                }
            }

            if (typeof (resp.TPLAPARDIAMAXIMOFACTURA) != "undefined") {
                this.diaFacturaParametro = resp.TPLAPARDIAMAXIMOFACTURA.numero;
            }

            if (typeof (resp.LICITUDFONDO) != "undefined") {
                if (resp.LICITUDFONDO.length > 0) {
                    this.grabadolicitudFondos = true; //no se graba la licitud de fondos
                    this.secuenciaDocumentoLicitud = resp.LICITUDFONDO[0].secuenciadocumentolicitud;
                }
            }
            if (typeof (resp.BOLETOS) != "undefined") {
                if (resp.BOLETOS.length > 0) {
                    this.tieneBoletos = true;
                }
            }

            // Llenar datos de producto para los documentos y consultar documentos
            this.tramiteDatosComponent.initDocumentosRequisitos(this.solicitudComponent);

            //Obtener el nombre del tipo producto
            if (typeof (this.solicitudComponent.ltipoproducto) != "undefined") {
                this.nproducto = this.solicitudComponent.ltipoproducto.find((element) => element.value === this.solicitudComponent.registro.ctipoproducto)?.label ?? "";
            }
        }

        this.componentedocs.valoridrelacionado = this.tplaoperacion.pk;
        this.coperacionDocs = this.tplaoperacion.pk;
        this.componentedocs.consultarDocumentos();
    }

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.t = this.tran; // Fija la transaccion original para aprobar la solicitud.

        if (!this.estaVacio(this.csolicitud)) {
            this.rqMantenimiento.csolicitud = this.csolicitud;
        }
        this.rqMantenimiento.monto = this.solicitudComponent.registro.monto;
        super.addMantenimientoPorAlias(this.solicitudComponent.alias, this.solicitudComponent.getMantenimiento(1));
        if (this.tramiteDatosComponent.bpmresultadotarea == 'A') {
            if (this.mostrarLicitudFondos) {
                if (!this.impresoLicitudFondos) {
                    this.mostrarMensajeError('DEBE IMPRIMIR LA LICITUD DE FONDOS ANTES DE CONTINUAR');
                    return;
                }
            }
            if (this.aplicaPremio) {
                if (this.porcentajePremioAplicado > 0) {
                    if (this.porcentajePremioAplicado > this.porcentajePremioReal) {
                        this.mostrarMensajeError("PORCENTAJE DEL PREMIO NO DEBE SER MAYOR AL DEl MÁXIMO")
                        return;
                    }
                } else {
                    this.mostrarMensajeError("DEBE INGRESAR EL PORCENTAJE DEL PREMIO")
                    return;
                }
            }
            if (this.aplicaPremio) {
                this.rqMantenimiento.copereacion = this.tplaoperacion.pk;
                this.rqMantenimiento.PREMIO = this.premioComponent.registrarPremio(this.tplaoperacion.pk, this.tplaoperacion.cmodulo, this.porcentajePremioAplicado, ((this.porcentajePremioAplicado / 100) * this.montoPDF).toFixed(2)).PREMIO;
            }
        }
        // Para Tramite y documentos del tramite
        this.rqMantenimiento = this.tramiteDatosComponent.previoGrabarTramite(this.rqMantenimiento);
        //this.componentedocs = this.tramiteDatosComponent.getComponenteDocumentos();
        if (!this.tramiteDatosComponent.getValidarRequisitos(this.componentehijo, this.rqMantenimiento)) {
            return;
        }
        super.grabar({ baseurl: environment.ZIMA_TRAMITES_API });
    }

    public crearDtoMantenimiento() {
        // No existe para el padre
    }


    agregarPremio() {
        if (this.porcentajePremioAplicado > 0) {
            if (this.porcentajePremioAplicado <= this.porcentajePremioReal) {
                this.mostrarDialogoGenerico = false;
            } else {
                this.mostrarMensajeError("PORCENTAJE DEL PREMIO NO DEBE SER MAYOR AL DEl MÁXIMOO")
                return;
            }
        } else {
            this.mostrarMensajeError("DEBE INGRESAR EL PORCENTAJE DEL PREMIO")
            return;
        }
    }

    cerrarModalPremio() {
        this.mostrarDialogoGenerico = false;
        this.porcentajePremioAplicado = 0;
        this.aplicaPremio = false;
    }
    mostraModalPremio() {
        if (this.aplicaPremio) {
            var d = new Date();
            var anio = d.getFullYear();
            var mes = d.getMonth() + 1;
            if (mes == 12) {
                mes = 1;
                anio++;
            } else {
                mes = mes + 1;
            }
            if (d.getDate() >= this.diaFacturaParametro) {
                this.mostrarMensajeWarn("LA FACTURA DEL PREMIO SE DEBE EMITIR CON LA FECHA DEL SIGUIENTE MES, DESDE 01-" + ((mes < 10) ? ("0" + mes) : mes) + "-" + anio);
            }
            this.mostrarDialogoGenerico = true;
            this.montoPDF = this.tplaoperacion.monto;
            if (!this.estaVacio(this.tplaoperacion.renovacion) && this.tplaoperacion.renovacion > 0) {
                if (this.tplaoperacion.montodisminucionrenovacion === null) {
                    this.montoPDF = parseFloat((this.tplaoperacion.monto - this.montoPDFAnteriores).toFixed(2));
                } else {
                    this.montoPDF = this.tplaoperacion.renovacion;
                }
            }
        }
        else
            this.mostrarDialogoGenerico = false;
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

        return this.solicitudComponent.validaGrabar() && this.debitosComponent.validaGrabar()
            && this.formapago.validaGrabar() && this.personasRelacionComponent.validaGrabar();
    }

    public postCommit(resp: any) {
        if (!this.estaVacio(this.rqMantenimiento.t) && this.rqMantenimiento.t === 100) {
            this.grabo = false;
            this.tablaAmortizacionComponent.postQuery(resp);
        }
        this.solicitudComponent.postCommit(resp, this.getDtoMantenimiento(this.solicitudComponent.alias));
        this.debitosComponent.postCommit(resp, this.getDtoMantenimiento(this.debitosComponent.alias));

        this.tramiteDatosComponent.procesarPostCommit(resp);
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

        const mfiltrop = {};
        mfiltrop['pk.codigo'] = 'PORCENTAJE_COMPRESION_PDF';
        const consultaParam = super.crearConsulta('TgenParametros', 'N', 't.pk', mfiltrop, null);
        this.addConsultaCatalogos('PORCENCOMPRESION', consultaParam, null, null);

        const valorParametro = { 'pk.codigo': 'FECHA_LICITUD_ACTUALIZACION' };
        const consultaParamFecha = super.crearConsulta('TgenParametros', 'N', 't.pk', null, null, valorParametro);
        this.addConsultaCatalogos('FECHAREPORTESLICITUD', consultaParamFecha, null, null);

        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {

        if (resp.PORCENCOMPRESION) {
            this.porcentajeCompresion = resp.PORCENCOMPRESION?.texto;
        }
        if (resp.FECHAREPORTESLICITUD) {
            this.fechaReporteLicitudActualizado = resp.FECHAREPORTESLICITUD?.numero;
        }
    }

    public llenarTipoProducto(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
        this.componentehijo.solicitudComponent.ltipoproductototal = pListaResp;
    }

    /*descargarReporteTablaPagos(): void {
        this.jasper.nombreReporteJasper = '6/tablaamortizacion.jasper';
        this.jasper.nombreArchivo = 'TABLA_PAGOS_' + this.tplaoperacion.pk;
        // Agregar parametros
        this.jasper.parametros.coperacion = this.tplaoperacion.pk;
        this.jasper.parametros.sucursal = this.appService.dtoServicios.mradicacion.nsucursal;
        this.jasper.parametros.oficina = this.appService.dtoServicios.mradicacion.nagencia;
        this.jasper.parametros.nproducto = this.nproducto;
        this.jasper.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        this.jasper.parametros.cpersona = this.solicitudComponent.registro.cpersona + '|long';

        this.jasper.generaReporteCore();
    }*/

    descargarReporteLicitudFondos(): void {
        let esLicitudActualizado = this.tplaoperacion.fapertura >= this.fechaReporteLicitudActualizado;
        this.lavado.nombreReporteJasper = (esLicitudActualizado) ? '6/licitudFondosDPF_v2.jasper' : '6/licitudFondosDPF.jasper';
        this.lavado.nombreArchivo = 'LICITUD_FONDOS_DPF_' + this.tplaoperacion.pk;
        // Agregar parametros
        this.lavado.parametros.coperacion = this.tplaoperacion.pk;
        this.lavado.parametros.cpersona = this.solicitudComponent.registro.cpersona + '|long';
        this.lavado.parametros.nproducto = this.nproducto;
        this.lavado.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        this.lavado.parametros.secdocumento = this.secuenciaDocumentoLicitud ?? 0;

        if (!this.lavado.grabadolicitudFondos)
            this.lavado.grabadolicitudFondos = this.grabadolicitudFondos;
        this.lavado.generaReporteCoreLicitud(this.tplaoperacion.cpersona, this.tplaoperacion.pk, this.tplaoperacion.monto.toString(), "0", 3, this.tplaoperacion.origenfondos, "DEPOSITOS A PLAZO FIJO", "");
        this.impresoLicitudFondos = true;
    }

    descargarReporteCertificado(): void {
        // Esta es la poliza debido a que en el reporte dice POLIZA, NO TIENE CAMBIOS
        this.jasperpagare.nombreReporteJasper = '6/certificadoDepositoPlazoFijoEspecie.jasper';
        this.jasperpagare.nombreArchivo = 'CERTIFICADO_DEPOSITO_PLAZO_FIJO_ESPECIE' + this.tplaoperacion.pk;
        // Agregar parametros
        this.jasperpagare.parametros.coperacion = this.tplaoperacion.pk;
        this.jasperpagare.generaReporteCoreEspecie(this.tplaoperacion.csucursal, this.tplaoperacion.cagencia, 'DPFCERT', this.tplaoperacion.pk);
        this.impresoLicitudFondos = true;
    }

    descargarReporteResidenciaFiscal(): void {
        this.fiscal.encerar();
        this.fiscal.nombreReporteJasper = '6/residenciafiscal.jasper';
        this.fiscal.nombreArchivo = 'RESIDENCIA_FISCAL_' + this.tplaoperacion.pk;
        // Agregar parametros
        this.fiscal.parametros.coperacion = this.tplaoperacion.pk;
        this.fiscal.parametros.cpersona = this.solicitudComponent.registro.cpersona;
        this.fiscal.generaReporteCore();
    }

    descargarNuevoReporteCRS() {

        this.reporteCRS.mcampos.idrelacionado = String(this.tplaoperacion.pk);
        this.reporteCRS.mcampos.csolicitud = String(this.solicitudComponent.registro.pk);

        if (this.esPersonaNatural) {
            this.reporteCRS.mcampos.nombreReporteJasper = '3/residenciafiscalPersonasNaturales.jasper';
            this.reporteCRS.mcampos.nombreArchivo = 'RESIDENCIA_FISCAL_NATURALES_' + this.solicitudComponent.registro.cpersona;
        }
        if (this.esPersonaJuridica) {
            this.reporteCRS.mcampos.nombreReporteJasper = '3/residenciafiscalSociedades.jasper';
            this.reporteCRS.mcampos.nombreArchivo = 'RESIDENCIA_FISCAL_SOCIEDADES_' + this.solicitudComponent.registro.cpersona;
        }
        if (this.reporteCRS.mcampos.nombreReporteJasper != undefined && this.reporteCRS.mcampos.nombreReporteJasper != "") {
            //Enceramos los parametros
            this.reporteCRS.mcampos.parametros = {};
            this.reporteCRS.mcampos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
            this.reporteCRS.mcampos.parametros.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
            this.reporteCRS.mcampos.parametros.cpersona = this.solicitudComponent.registro.cpersona + '|long';
            this.reporteCRS.mcampos.parametros.nproducto = this.nproducto;
            //Puntos para la firma del documento
            this.reporteCRS.mcampos.posx = 400;
            this.reporteCRS.mcampos.posy = 150;
            this.reporteCRS.mcampos.pagina = 2;

            //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
            this.reporteCRS.mcampos.rutas = this.inicializarRutas();

            //Variable para que firme el jefe de agencia
            this.reporteCRS.mcampos.jefeAgencia = true;

            //Se desabilitar firma del asesor
            this.reporteCRS.mcampos.asesor = 'false';

            this.reporteCRS.ejecutarFirma();
        } else {
            this.mostrarMensajeError("PERSONA NO POSEE DEFINITO EL TIPO DE PERSONA")
        }
    }

    descargarNuevoReporteTablaPagos(event: any): void {

        this.tablapagos.mcampos.idrelacionado = String(this.tplaoperacion.pk);
        this.tablapagos.mcampos.csolicitud = String(this.solicitudComponent.registro.pk);

        this.tablapagos.jasperDocs.nombreReporteJasper = '6/tablaamortizacion.jasper';
        this.tablapagos.jasperDocs.nombreArchivo = 'TABLA_PAGOS_' + this.tplaoperacion.pk;

        //Enceramos los parametros
        this.tablapagos.jasperDocs.parametros.coperacion = this.tplaoperacion.pk;
        this.tablapagos.jasperDocs.parametros.sucursal = this.appService.dtoServicios.mradicacion.nsucursal;
        this.tablapagos.jasperDocs.parametros.oficina = this.appService.dtoServicios.mradicacion.nagencia;
        this.tablapagos.jasperDocs.parametros.nproducto = this.nproducto;
        this.tablapagos.jasperDocs.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        this.tablapagos.jasperDocs.parametros.cpersona = this.solicitudComponent.registro.cpersona + '|long';

        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        this.tablapagos.mcampos.rutas = this.inicializarRutas();

        if (event === true) {
            this.tablapagos.jasperDocs.generaReporteCore();
        }
    }

    descargarReporteTransferencia(): void {
        this.jaspertransferencia.nombreReporteJasper = '5/solicitud_transferencia_sorteo.jasper';
        this.jaspertransferencia.nombreArchivo = 'TRANSFERENCIA SORTEO' + this.tplaoperacion.pk;
        // Agregar parametros
        this.jaspertransferencia.parametros.coperacionexterno = this.tplaoperacion.pk;
        this.jaspertransferencia.parametros.cpersona = this.solicitudComponent.registro.cpersona + '|long';
        this.jaspertransferencia.parametros.nproducto = this.nproducto;
        this.jaspertransferencia.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        //Puntos para la firma del documento
        this.jaspertransferencia.generaReporteCore();
    }

    descargarReporteBoletos(): void {
        this.jaspertransferencia.nombreReporteJasper = '5/documentocupon.jasper';
        this.jaspertransferencia.nombreArchivo = 'CUPON SORTEO' + this.tplaoperacion.pk;
        // Agregar parametros
        this.jaspertransferencia.parametros.coperacionexterno = this.tplaoperacion.pk;
        this.jaspertransferencia.parametros.cmoduloorigen = this.mod;
        this.jaspertransferencia.generaReporteCore();
    }


    public consultaTablaPremios() {
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'CONSULTAVALORPREMIOSANTERIORES';
        rqConsulta.csolicitud = this.mfiltros.pk;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod == 'OK') {
                        if (resp.montoPremioAnteriores != undefined)
                            this.montoPDFAnteriores = resp.montoPremioAnteriores;
                        return;
                    } else {
                        console.log("todo por error")
                    }

                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    descargarNuevoReporteEspecie(): void {
        // Esta es la poliza debido a que en el reporte dice POLIZA, NO TIENE CAMBIOS
        this.especieFiscal.mcampos.idrelacionado = String(this.tplaoperacion.pk);
        this.especieFiscal.mcampos.csolicitud = String(this.solicitudComponent.registro.pk);

        this.especieFiscal.mcampos.nombreReporteJasper = '6/certificado_dep.jasper';
        this.especieFiscal.mcampos.nombreArchivo = 'CERTIFICADO_' + this.tplaoperacion.pk;

        //Enceramos los parametros
        this.especieFiscal.mcampos.parametros = {};
        this.especieFiscal.mcampos.parametros.coperacion = this.tplaoperacion.pk;

        //Parametro para no ejecutar firma de documento
        this.especieFiscal.mcampos.firma = 'false';

        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        this.especieFiscal.mcampos.rutas = this.inicializarRutas();

        this.especieFiscal.ejecutarFirma();
        this.impresoLicitudFondos = true;
    }

    descargarNuevoReporteCertificado(): void {
        // Esta es la poliza debido a que en el reporte dice POLIZA, NO TIENE CAMBIOS
        this.certdeposito.mcampos.idrelacionado = String(this.tplaoperacion.pk);
        this.certdeposito.mcampos.csolicitud = String(this.solicitudComponent.registro.pk);

        this.certdeposito.mcampos.nombreReporteJasper = '6/certificadoDepositoPlazoFijoEspecie.jasper';
        this.certdeposito.mcampos.nombreArchivo = 'CERTIFICADO_DEPOSITO_PLAZO_FIJO_ESPECIE' + this.tplaoperacion.pk;

        //Enceramos los parametros
        this.certdeposito.mcampos.parametros = {};
        this.certdeposito.mcampos.parametros.coperacion = this.tplaoperacion.pk;

        //Parametro para no ejecutar firma de documento
        this.certdeposito.mcampos.firma = 'false';

        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        this.certdeposito.mcampos.rutas = this.inicializarRutas();

        this.certdeposito.generaReporteCoreEspecie(this.tplaoperacion.csucursal, this.tplaoperacion.cagencia, 'DPFCERT', this.tplaoperacion.pk);
        this.impresoLicitudFondos = true;

    }

    validarLicitudFondos(event: any) {
        this.impresoLicitudFondos = true;
    }

    descargarNuevoReporteLicitudFondos(): void {
        let esLicitudActualizado = this.tplaoperacion.fapertura >= this.fechaReporteLicitudActualizado;
        this.licitudComponente.mcampos.idrelacionado = String(this.tplaoperacion.pk);
        this.licitudComponente.mcampos.csolicitud = String(this.solicitudComponent.registro.pk);
        this.licitudComponente.mcampos.nombreArchivo = 'LICITUD_FONDOS_DPF_' + this.tplaoperacion.pk;
        this.licitudComponente.mcampos.nombreReporteJasper = (esLicitudActualizado) ? '6/licitudFondosDPF_v2.jasper' : '6/licitudFondosDPF.jasper';

        //Enceramos los parametros
        this.licitudComponente.mcampos.parametros = {};
        this.licitudComponente.mcampos.parametros.coperacion = this.tplaoperacion.pk;
        this.licitudComponente.mcampos.parametros.cpersona = this.solicitudComponent.registro.cpersona + '|long';
        this.licitudComponente.mcampos.parametros.nproducto = this.nproducto;
        this.licitudComponente.mcampos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        this.licitudComponente.mcampos.parametros.secdocumento = this.secuenciaDocumentoLicitud ?? 0;

        //Puntos para la firma del documento
        this.licitudComponente.mcampos.posx = 400;
        this.licitudComponente.mcampos.posy = (esLicitudActualizado) ? 400 : 125;
        this.licitudComponente.mcampos.pagina = (esLicitudActualizado) ? 2 : 1;

        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        this.licitudComponente.mcampos.rutas = this.inicializarRutas();

        if (!this.licitudComponente.mcampos.grabadolicitudFondos)
            this.licitudComponente.mcampos.grabadolicitudFondos = this.grabadolicitudFondos;

        this.licitudComponente.generaReporteCoreLicitud(this.tplaoperacion.cpersona, this.tplaoperacion.pk, this.tplaoperacion.monto.toString(), "0", 3, this.tplaoperacion.origenfondos, "DEPOSITOS A PLAZO FIJO", "");
        this.impresoLicitudFondos = true;


    }

    descargarNuevoReporteBoletos(event: any): void {
        this.boletosComponente.mcampos.idrelacionado = String(this.tplaoperacion.pk);
        this.boletosComponente.mcampos.csolicitud = String(this.solicitudComponent.registro.pk);

        this.boletosComponente.jasperDocs.nombreReporteJasper = '5/documentocupon.jasper';
        this.boletosComponente.jasperDocs.nombreArchivo = 'CUPON SORTEO' + this.tplaoperacion.pk;
        // Agregar parametros
        this.boletosComponente.jasperDocs.parametros.coperacionexterno = this.tplaoperacion.pk;
        this.boletosComponente.jasperDocs.parametros.cmoduloorigen = this.mod;

        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        this.boletosComponente.mcampos.rutas = this.inicializarRutas();

        if (event === true) {
            this.boletosComponente.jasperDocs.generaReporteCore();
        }

    }

    inicializarRutas() {
        return {
            anio: String(this.anioactual),
            mes: String(this.mesactual),
            dia: String(this.diaactual),
            sucursal: String(this.appService.dtoServicios.mradicacion.csucursal),
            identificacion: String(this.solicitudComponent.registro.mdatos.identificacion),
            solicitud: String(this.csolicitud),
            coperacion: String(this.tplaoperacion.pk)
        };
    }

}
