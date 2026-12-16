import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { environment } from 'src/environments/environment';

import { DocsTransaccionComponent } from '@cima/modulos/documentos/util/docstransaccion/componentes/docsTransaccion.component';
import { DocsTramitesComponent } from '@cima/modulos/documentos/util/docstramites/componentes/docsTramites.component';
import { DatosGeneralesComponent } from '../../flujoimpresion/tab/datosgenerales/componentes/_datosGenerales.component';
import { SolicitudComponent } from '../../flujoimpresion/tab/datosgenerales/componentes/_solicitud.component';
import { PremioComponent } from '../../../premio/componentes/premio.component';
import { DebitosComponent } from '../../flujoimpresion/tab/datosgenerales/componentes/_debitos.component';
import { TablaAmortizacionComponent } from '../../flujoimpresion/tab/tablaamortizacion/componentes/_tablaAmortizacion.component';
import { FormaPagoComponent } from '../../flujoimpresion/tab/formapago/componentes/_formaPago.component';
import { PersonasRelacionComponent } from '../../flujoimpresion/tab/personasrelacion/componentes/_personasRelacion.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { LovOperacionPlazoComponent } from '@cima/modulos/plazo/lov/operacion/componentes/lov.operacionPlazo.component';
import { ValidadorHuellaTramitesComponent } from '@cima/modulos/biometria/huella/util/validadorhuellatramites/validadorHuellaTramites.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../../util/componentes/jasper/jasper.module';
import { DocsTransaccionModule } from '@cima/modulos/documentos/util/docstransaccion/docsTransaccion.module';
import { DocsTramitesModule } from '@cima/modulos/documentos/util/docstramites/docsTramites.module';

@Component({
    selector: 'app-aprobar-tasa',
    templateUrl: 'solicitudImpresion.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent, LovOperacionPlazoComponent, JasperModule, DocsTransaccionModule, PremioComponent,
        ValidadorHuellaTramitesComponent, DocsTramitesModule, FormaPagoComponent, PersonasRelacionComponent, TablaAmortizacionComponent, SolicitudComponent, DatosGeneralesComponent, DebitosComponent],
})
export class SolicitudImpresionComponent extends BaseComponent implements OnInit, AfterViewInit {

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

    @ViewChild(DocsTransaccionComponent, { static: true })
    docsportransaccion: DocsTransaccionComponent;

    @ViewChild(LovOperacionPlazoComponent, { static: false })
    private lovOperacion: LovOperacionPlazoComponent;

    @ViewChild(ValidadorHuellaTramitesComponent, { static: true })
    validaHuellaTramiteComponent: ValidadorHuellaTramitesComponent;

    @ViewChild('transferencia', { static: false })
    public jaspertransferencia: JasperComponent;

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

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    private csolicitud = 0;

    private tplaoperacion = null;
    public montoPDF: number = 0;
    public montoPDFAnteriores: number = 0;
    private secuenciaDocumentoLicitud = 0;
    public fechaReporteLicitudActualizado = 0;
    public fechaReporteLicitudActualizado_v2 = 0;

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
    esPersonaNatural = false;
    esPersonaJuridica = false;
    grabadolicitudFondos = false
    tieneBoletos = false;

    //Nombre del producto
    nproducto: string = null;
    cdocumentotareaTablaP: number = 1;
    cdocumentotareaLicitud: number = 2;
    cdocumentotareaCRS: number = 3;
    cdocumentotareaTransfe: number = 4;
    cdocumentotareaPoliza: number = 5;
    cdocumentotareaEspecie: number = 6;
    cdocumentotareaBoleto: number = 7;
    esplazo: boolean = true;
    coperacionDocs: number = null;
    eventReporteCertificado: any = null;

    //control de especie
    especieControl: any;

    //PARAMETRO QUE INDICA EL PORCENTAJE DE COMPRESION DEL PDF
    porcentajeCompresion: string = null;

    constructor(router: Router, appService: AppService, public route: ActivatedRoute) {
        super(router, appService, 'ABSTRACT', 'CREASOLICITUDINGRESO', false);
        this.componentehijo = this;
    }

    ngOnInit() {

        this.mostrarLicitudFondos = false;
        this.impresoLicitudFondos = false;
        this.mostrarBotonPremio = false;
        this.componentehijo = this;
        super.init(this.formFiltros, this.route);
        this.consultarCatalogos();

        // cambiar cuando se use ya documentos firmados
        this.docsportransaccion.ejecutaMantenimientoDocumentos = false;
        // documentos
        this.componentedocs = this.docsportransaccion;
        this.componentedocs.cmodulodocs = 6;
        this.componentedocs.ctransacciondocs = 40;
    }

    ngAfterViewInit() {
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
        this.coperacionDocs = null;
        this.especieControl = null;
        this.crearDtoConsulta();
        this.consultaTablaPremios();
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
        this.validaHuellaTramiteComponent.cambioEstadoHuella(resp.TPLAOPERACION.firmadigital);
        if (!this.validaHuellaTramiteComponent.pasaValidaciones()) return;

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

            if (((this.estaVacio(resp.TPLASOLICITUD.essolicitudnueva) || resp.TPLASOLICITUD.essolicitudnueva === true) || resp.TPLASOLICITUD.renovacionconincremento === true) && montoPlazoFijo >= montomaximoPermitidoLavadoActivos) {
                this.mostrarLicitudFondos = true;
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

            //Obtener el nombre del tipo producto
            if (typeof (this.solicitudComponent.ltipoproducto) != "undefined") {
                this.nproducto = this.solicitudComponent.ltipoproducto.find((element) => element.value === this.solicitudComponent.registro.ctipoproducto)?.label ?? "";
            }

            this.componentedocs.valoridrelacionado = this.tplaoperacion.pk;
            this.componentedocs.consultarDocumentos();
            this.coperacionDocs = this.tplaoperacion.pk;
            this.mcampos.firmadigital = this.tplaoperacion.firmadigital;
        }

    }

    // Inicia MANTENIMIENTO *********************
    grabar(): void {

        if (this.grabo) {
            this.mostrarMensajeError("TRANSACCIÓN YA APLICADA");
            return;
        }

        if (this.estaVacio(this.mcampos.coperacion)) {
            this.mostrarMensajeError("DEBE SELECCIONAR UNA OPERACIÓN");
            return;
        }

        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.t = this.tran; // Fija la transaccion original para aprobar la solicitud.

        if (!this.estaVacio(this.csolicitud)) {
            this.rqMantenimiento.csolicitud = this.csolicitud;
        }
        this.rqMantenimiento.monto = this.solicitudComponent.registro.monto;
        super.addMantenimientoPorAlias(this.solicitudComponent.alias, this.solicitudComponent.getMantenimiento(1));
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

        const valorParam = { 'pk.codigo': 'FECHA_LICITUD_ACTUALIZACION_V2' };
        const consultaParamFecha_v2 = super.crearConsulta('TgenParametros', 'N', 't.pk', null, null, valorParam);
        this.addConsultaCatalogos('FECHAREPORTESLICITUD_V2', consultaParamFecha_v2, null, null);

        this.ejecutarConsultaCatalogos();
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

    mostrarLovPersona(): void {
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonaSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.reEstablecerVariables();
            this.mfiltros.cpersona = reg.registro.cpersona;
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;

            this.mcampos.nombre = reg.registro.nombre;
            this.csolicitud = 0;
            this.mcampos.csolicitud = null;

            this.validaHuellaTramiteComponent.fijarDatosPersona(reg.registro, false, 'consultar', false);

        }
    }

    reEstablecerVariables() {
        this.coperacionDocs = null;
        this.mostrarBotonPremio = false;
        this.tieneBoletos = false;
        this.mostrarLicitudFondos = false;

        this.mcampos.csolicitud = null;
        this.csolicitud = null;
        this.mcampos.fapertura = null;
        this.mfiltros.pk = null;
        this.mcampos.coperacion = null;
        this.mcampos.cmoneda = null;
    }

    mostrarLovOperacion(): void {
        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
            return;
        }
        this.lovOperacion.mfiltros.cestatus = 'VIG';
        this.lovOperacion.mfiltros.cpersona = this.mcampos.cpersona;
        this.lovOperacion.consultar();
        this.lovOperacion.showDialog();

    }

    fijarLovOperacionSelec(reg: any): void {
        this.mcampos.csolicitud = reg.registro.csolicitud;
        this.csolicitud = reg.registro.csolicitud;
        this.mcampos.fapertura = reg.registro.faper;
        this.mfiltros.pk = reg.registro.csolicitud;
        this.mcampos.coperacion = reg.registro.coperacion;
        this.mcampos.cmoneda = reg.registro.cmoneda;

        //DATOS DE VENTANILLA EXTENSION
        this.mcampos.cventanillaext = reg.registro.cventanillaext;
        this.consultar();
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

            this.reporteCRS.mcampos.cventanillaext = this.mcampos.cventanillaext;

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

    descargarNuevoReporteTablaPagos(): void {
        this.tablapagos.mcampos.nombreReporteJasper = '6/tablaamortizacion.jasper';
        this.tablapagos.mcampos.nombreArchivo = 'TABLA_PAGOS_' + this.tplaoperacion.pk;

        this.tablapagos.mcampos.idrelacionado = String(this.tplaoperacion.pk);
        this.tablapagos.mcampos.csolicitud = String(this.solicitudComponent.registro.pk);

        //Enceramos los parametros
        this.tablapagos.mcampos.parametros = {};
        this.tablapagos.mcampos.parametros.coperacion = this.tplaoperacion.pk;
        this.tablapagos.mcampos.parametros.sucursal = this.appService.dtoServicios.mradicacion.nsucursal;
        this.tablapagos.mcampos.parametros.oficina = this.appService.dtoServicios.mradicacion.nagencia;
        this.tablapagos.mcampos.parametros.nproducto = this.nproducto;
        this.tablapagos.mcampos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        this.tablapagos.mcampos.parametros.cpersona = this.solicitudComponent.registro.cpersona + '|long';
        this.tablapagos.mcampos.firmaoculta = true;

        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        this.tablapagos.mcampos.rutas = this.inicializarRutas();
        this.tablapagos.ejecutarFirma();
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


    verificarEspecie(event: any): void {
        if (this.especieControl) {
            this.descargarNuevoReporteCertificado(event);
        } else {
            this.eventReporteCertificado = event;
            this.encerarConsultaCatalogos();
            const mfiltroEspecieControl = {
                "coperacion": this.mcampos.coperacion,
                "vigente": true,
                "ctipoespecie": "DPFCERT"
            }
            const consultaespecieControl = super.crearConsulta('TgenEspecieControl', 'N', 't.pk', mfiltroEspecieControl, null);
            this.addConsultaCatalogos('ESPECIECONTROL', consultaespecieControl, null, null, null);
            this.ejecutarConsultaCatalogos();
        }
    }

    postQueryCatalogos(resp) {
        if ('ESPECIECONTROL' in resp) {
            if (!this.estaVacio(resp.ESPECIECONTROL)) {
                this.especieControl = resp.ESPECIECONTROL;
            }
            this.descargarNuevoReporteCertificado(this.eventReporteCertificado);
        }

        if (resp.PORCENCOMPRESION) {
            this.porcentajeCompresion = resp.PORCENCOMPRESION?.texto;
        }
        if (resp.FECHAREPORTESLICITUD) {
            this.fechaReporteLicitudActualizado = resp.FECHAREPORTESLICITUD?.numero;
        }
        if (resp.FECHAREPORTESLICITUD_V2) {
            this.fechaReporteLicitudActualizado_v2 = resp.FECHAREPORTESLICITUD_V2?.numero;
        }
    }

    descargarNuevoReporteCertificado(event: any): void {
        // Esta es la poliza debido a que en el reporte dice POLIZA, NO TIENE CAMBIOS
        this.certdeposito.mcampos.idrelacionado = String(this.tplaoperacion.pk);
        this.certdeposito.mcampos.csolicitud = String(this.solicitudComponent.registro.pk);

        this.certdeposito.jasperDocs.nombreReporteJasper = '6/certificadoDepositoPlazoFijoEspecie.jasper';
        this.certdeposito.jasperDocs.nombreArchivo = 'CERTIFICADO_DEPOSITO_PLAZO_FIJO_ESPECIE' + this.tplaoperacion.pk;

        //Enceramos los parametros
        this.certdeposito.jasperDocs.parametros.coperacion = this.tplaoperacion.pk;

        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        this.certdeposito.mcampos.rutas = this.inicializarRutas();

        if (event === true) {
            if (this.especieControl) {
                this.certdeposito.jasperDocs.parametros.coperacion
                this.certdeposito.jasperDocs.parametros.csucursalespecie = this.especieControl.csucursal;
                this.certdeposito.jasperDocs.parametros.cagenciaespecie = this.especieControl.cagencia;
                this.certdeposito.jasperDocs.parametros.ctipoespecie = this.especieControl.ctipoespecie;
                this.certdeposito.jasperDocs.parametros.coperacionespecie = this.especieControl.coperacionespecie;
                this.certdeposito.jasperDocs.parametros.numespecie = this.especieControl.numespecie;
                this.certdeposito.jasperDocs.generaReporteCore();
            } else {
                this.certdeposito.jasperDocs.generaReporteCoreEspecie(this.tplaoperacion.csucursal, this.tplaoperacion.cagencia, 'DPFCERT', this.tplaoperacion.pk);
            }
            this.impresoLicitudFondos = true;
        }
    }


    validarLicitudFondos(event: any) {
        this.impresoLicitudFondos = true;
    }

    descargarNuevoReporteLicitudFondos(): void {
        let posicionY = 0;
        let posicionX = 400;
        let posicionPagina = 0;
        this.licitudComponente.mcampos.idrelacionado = String(this.tplaoperacion.pk);
        this.licitudComponente.mcampos.csolicitud = String(this.solicitudComponent.registro.pk);

        let fapertura = this.tplaoperacion.fapertura;
        if (fapertura < this.fechaReporteLicitudActualizado) {
            this.licitudComponente.mcampos.nombreReporteJasper = '6/licitudFondosDPF.jasper';
            posicionY = 125;
            posicionPagina = 1;
        } else if (fapertura < this.fechaReporteLicitudActualizado_v2) {
            this.licitudComponente.mcampos.nombreReporteJasper = '6/licitudFondosDPF_v2.jasper';
            posicionY = 400;
            posicionPagina = 2;
        } else {
            this.licitudComponente.mcampos.nombreReporteJasper = '6/licitudFondosDPF_v3.jasper';
            posicionX = 390;
            posicionY = 115;
            posicionPagina = 1;
        }

        this.licitudComponente.mcampos.nombreArchivo = 'LICITUD_FONDOS_DPF_' + this.tplaoperacion.pk;

        //Enceramos los parametros
        this.licitudComponente.mcampos.parametros = {};
        this.licitudComponente.mcampos.parametros.coperacion = this.tplaoperacion.pk;
        this.licitudComponente.mcampos.parametros.cpersona = this.solicitudComponent.registro.cpersona + '|long';
        this.licitudComponente.mcampos.parametros.nproducto = this.nproducto;
        this.licitudComponente.mcampos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        this.licitudComponente.mcampos.parametros.secdocumento = this.secuenciaDocumentoLicitud ?? 0;

        //Puntos para la firma del documento
        this.licitudComponente.mcampos.posx = posicionX;
        this.licitudComponente.mcampos.posy = posicionY;
        this.licitudComponente.mcampos.pagina = posicionPagina;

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
