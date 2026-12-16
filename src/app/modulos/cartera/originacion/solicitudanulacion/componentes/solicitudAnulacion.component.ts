import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { LovSolicitudesComponent } from '../../../lov/solicitudes/componentes/lov.solicitudes.component';

import { PersonasRelacionComponent } from '../../solicitudingreso/submodulos/personasrelacion/componentes/_personasRelacion.component';
import { SegurosComponent } from '../../solicitudingreso/submodulos/seguros/componentes/_seguros.component';
import { CuentasDebitoComponent } from '../../solicitudingreso/submodulos/cuentasdebito/componentes/_cuentasDebito.component';
import { GastosLiquidacionComponent } from '../../solicitudingreso/submodulos/gastosliquidacion/componentes/_gastosLiquidacion.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { GarantiasRelacionComponent } from '../../solicitudingreso/submodulos/garantiasrelacion/componentes/_garantiasRelacion.component';
import { LovOperacionCarteraComponent } from '@cima/modulos/cartera/lov/operacion/componentes/lov.operacionCartera.component';
import { TablaAmortizacionComponent } from '@cima/modulos/cartera/consultas/consultaoperacion/submodulos/tablaamortizacion/componentes/_tablaAmortizacion.component';
import { DatosGeneralesComponent } from '../../solicitudingreso/submodulos/datosgenerales/componentes/_datosGenerales.component';
import { SolicitudComponent } from '../../solicitudingreso/submodulos/datosgenerales/componentes/_solicitud.component';
import { DatosComponent } from '../../solicitudingreso/submodulos/datosgenerales/componentes/_datos.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-solicitud-anulacion',
    templateUrl: 'solicitudAnulacion.html',
    standalone: true,
    imports: [SharedModule,
        DatosGeneralesComponent, SolicitudComponent, DatosComponent, TablaAmortizacionComponent, LovPersonasComponent, PersonasRelacionComponent,
        SegurosComponent, CuentasDebitoComponent, GastosLiquidacionComponent, JasperModule, GarantiasRelacionComponent, LovOperacionCarteraComponent],
})
export class SolicitudAnulacionComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(LovSolicitudesComponent, { static: false })
    private lovSolicitudes: LovSolicitudesComponent;

    @ViewChild(LovOperacionCarteraComponent, { static: false })
    private lovOperacion: LovOperacionCarteraComponent;

    @ViewChild(DatosGeneralesComponent, { static: false })
    datosGeneralesComponent: DatosGeneralesComponent;

    @ViewChild(SolicitudComponent, { static: true })
    solicitudComponent: SolicitudComponent;

    @ViewChild(DatosComponent, { static: true })
    datosComponent: DatosComponent;

    @ViewChild(CuentasDebitoComponent, { static: false })
    cuentasDebitoComponent: CuentasDebitoComponent;

    @ViewChild(TablaAmortizacionComponent, { static: false })
    tablaAmortizacionComponent: TablaAmortizacionComponent;

    @ViewChild(GastosLiquidacionComponent, { static: false })
    gastosLiquidacionComponent: GastosLiquidacionComponent;

    @ViewChild(PersonasRelacionComponent, { static: false })
    personasRelacionComponent: PersonasRelacionComponent;

    @ViewChild(SegurosComponent, { static: false })
    segurosComponent: SegurosComponent;

    @ViewChild(GarantiasRelacionComponent, { static: true })
    garantias: GarantiasRelacionComponent;

    @ViewChild('tblapagos', { static: false })
    public jasper: JasperComponent;

    @ViewChild('pagare', { static: false })
    public jasperpagare: JasperComponent;

    @ViewChild('authdeb', { static: false })
    public jasperauthdeb: JasperComponent;

    @ViewChild('authdon', { static: false })
    public jasperauthdon: JasperComponent;

    @ViewChild('notificacion', { static: false })
    public jaspernotificacion: JasperComponent;

    @ViewChild('liquidacion', { static: false })
    public jasperliquidacion: JasperComponent;

    @ViewChild('lavado', { static: false })
    public lavado: JasperComponent;

    @ViewChild('fiscal', { static: false })
    public fiscal: JasperComponent;

    @ViewChild('solicitud', { static: false })
    public solicitud: JasperComponent;

    private csolicitud = 0;

    public tcaroperacion: any = {};

    constructor(router: Router, appService: AppService, public route: ActivatedRoute) {
        super(router, appService, 'ABSTRACT', 'CREASOLICITUDINGRESO', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros, this.route);
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
        this.datosGeneralesComponent.formeditable = false;
        this.datosGeneralesComponent.editarorg = false;
        this.solicitudComponent.verificaValidacionForm = false;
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

        const conDatos = this.datosComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.datosComponent.alias, conDatos);

        const conDebitos = this.cuentasDebitoComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.cuentasDebitoComponent.alias, conDebitos);

        this.personasRelacionComponent.mfiltros.pk_csolicitud = this.csolicitud;
        const conPerRelacion = this.personasRelacionComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personasRelacionComponent.alias, conPerRelacion);

        this.segurosComponent.mfiltros.pk_csolicitud = this.csolicitud;
        const conSeguro = this.segurosComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.segurosComponent.alias, conSeguro);

        this.gastosLiquidacionComponent.mfiltros.pk_csolicitud = this.csolicitud;
        const conGastos = this.gastosLiquidacionComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.gastosLiquidacionComponent.alias, conGastos);

        this.garantias.mfiltros.pk_csolicitud = this.csolicitud;
        const conGarantias = this.garantias.crearDtoConsulta();
        this.addConsultaPorAlias(this.garantias.alias, conGarantias);

        const mfiltrosoperacion = {};
        mfiltrosoperacion['csolicitud'] = this.csolicitud;
        const consultaOpe = super.crearConsulta('TcarOperacion', 'N', 't.pk', mfiltrosoperacion, null);
        consultaOpe.addSubquery('TgenFrecuencia', 'nombre', 'nfrecuencia', 'i.pk = t.cfrecuecia');
        this.addConsultaPorAlias('TCAROPERACION', consultaOpe);
    }

    private fijarFiltrosConsulta() {
        // El componente de BPM llena la variable mfiltros del componenteprincipal
        // this.csolicitud = this.mfiltros.pk;

        this.solicitudComponent.mfiltros.pk = this.csolicitud;
        this.solicitudComponent.mfiltros.cpersona = this.mfiltros.cpersona;
        this.solicitudComponent.fijarFiltrosConsulta();

        this.datosComponent.mfiltros.pk = this.csolicitud;
        this.datosComponent.fijarFiltrosConsulta();

        this.cuentasDebitoComponent.mfiltros.pk_csolicitud = this.csolicitud;
        this.cuentasDebitoComponent.fijarFiltrosConsulta();

        this.personasRelacionComponent.mfiltros.pk_csolicitud = this.csolicitud;
        this.personasRelacionComponent.fijarFiltrosConsulta();

        this.segurosComponent.mfiltros.pk_csolicitud = this.csolicitud;
        this.segurosComponent.fijarFiltrosConsulta();

        this.gastosLiquidacionComponent.mfiltros.pk_csolicitud = this.csolicitud;
        this.gastosLiquidacionComponent.fijarFiltrosConsulta();

        this.garantias.mfiltros.pk_csolicitud = this.csolicitud;
        this.garantias.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        return this.solicitudComponent.validaFiltrosRequeridos() && this.datosComponent.validaFiltrosRequeridos()
            && this.cuentasDebitoComponent.validaFiltrosRequeridos() && this.personasRelacionComponent.validaFiltrosRequeridos()
            && this.segurosComponent.validaFiltrosRequeridos() && this.gastosLiquidacionComponent.validaFiltrosRequeridos() && this.garantias.validaFiltrosRequeridos();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.solicitudComponent.postQuery(resp);
        this.datosComponent.postQuery(resp);
        this.cuentasDebitoComponent.postQuery(resp);
        this.personasRelacionComponent.postQuery(resp);
        this.segurosComponent.postQuery(resp);
        this.gastosLiquidacionComponent.postQuery(resp);
        this.garantias.postQuery(resp);

        if (this.csolicitud !== 0) {
            this.editable = false;
        }
        this.mcampos.csolicitud = this.solicitudComponent.registro.pk;
        this.solicitudComponent.mfiltros.cpersona = this.solicitudComponent.registro.cpersona;
        this.solicitudComponent.mcampos.gastosliquidacion = this.gastosLiquidacionComponent.mcampos.totalgastos;
        this.solicitudComponent.mcampos.gastosfinanciar = this.gastosLiquidacionComponent.mcampos.totalfinanciar;
        this.datosComponent.mcampos.cpersona = this.solicitudComponent.registro.cpersona;
        this.cuentasDebitoComponent.mcampos.cpersona = this.solicitudComponent.registro.cpersona;
        this.personasRelacionComponent.mcampos.cpersona = this.solicitudComponent.registro.cpersona;
        this.segurosComponent.mcampos.cpersona = this.solicitudComponent.registro.cpersona;
        this.gastosLiquidacionComponent.mcampos.cpersona = this.gastosLiquidacionComponent.registro.cpersona;
        this.garantias.mcampos.cpersona = this.solicitudComponent.registro.cpersona;

        if (resp.cod === 'OK') {
            this.tcaroperacion = resp.TCAROPERACION;
        }

        this.tablaAmortizacionComponent.mfiltrosigual.coperacion = this.tcaroperacion.pk;
        this.tablaAmortizacionComponent.consultar();
    }

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.coperacion = this.tcaroperacion.pk;

        super.grabar({ multiplecommit: false });
    }

    public crearDtoMantenimiento() {
        // No existe para el padre
    }

    validaGrabar() {
        return this.solicitudComponent.validaGrabar() && this.datosComponent.validaGrabar() &&
            this.cuentasDebitoComponent.validaGrabar() && this.personasRelacionComponent.validaGrabar() &&
            this.segurosComponent.validaGrabar() && this.garantias.validaGrabar();
    }

    public postCommit(resp: any) {
        if (resp.od == 'OK') {
            this.mcampos.csolicitud = resp.csolicitud;
            this.csolicitud = resp.csolicitud;
        }

        this.solicitudComponent.postCommit(resp, this.getDtoMantenimiento(this.solicitudComponent.alias));
        this.datosComponent.postCommit(resp, this.getDtoMantenimiento(this.datosComponent.alias));
        this.cuentasDebitoComponent.postCommit(resp, this.getDtoMantenimiento(this.cuentasDebitoComponent.alias));
        this.personasRelacionComponent.postCommit(resp, this.getDtoMantenimiento(this.personasRelacionComponent.alias));
        this.segurosComponent.postCommit(resp, this.getDtoMantenimiento(this.segurosComponent.alias));
        this.garantias.postCommit(resp, this.getDtoMantenimiento(this.garantias.alias));

        if (resp.cod == 'OK') {
            this.tablaAmortizacionComponent.consultar();
        }
    }

    mostrarLovPersona(): void {
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonaSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltros.cpersona = reg.registro.cpersona;
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;

            this.mcampos.nombre = reg.registro.nombre;
            this.csolicitud = 0;
            this.mcampos.csolicitud = null;

            this.mostrarLovOperacion();
        }
    }

    mostrarLovOperacion(): void {
        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
            return;
        }
        this.lovOperacion.mfiltros.cestatus = 'APR';
        this.lovOperacion.mfiltros.cpersona = this.mcampos.cpersona;
        this.lovOperacion.consultar();
        this.lovOperacion.showDialog();

    }

    fijarLovOperacionSelec(reg: any): void {
        this.mcampos.csolicitud = reg.registro.csolicitud;
        this.csolicitud = reg.registro.csolicitud;
        this.consultar();
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const mfiltrosProd: any = { 'pk_cmodulo': 7 };
        const consultaProd = super.crearConsulta('TgenProducto', 'Y', 't.nombre', mfiltrosProd, {});
        consultaProd.cantidad = 100;
        this.addConsultaCatalogos('PRODUCTO', consultaProd, this.solicitudComponent.lproducto, super.llenaListaCatalogo, 'pk.cproducto');

        const mfiltrosTipoProd: any = { 'pk_cmodulo': 7 };
        const consultaTipoProd = super.crearConsulta('TcarProducto', 'Y', 't.nombre', mfiltrosTipoProd, {});
        consultaTipoProd.cantidad = 100;
        this.addConsultaCatalogos('TIPOPRODUCTO', consultaTipoProd, this.solicitudComponent.ltipoproducto, this.llenarTipoProducto, '', this.componentehijo);

        const consultaFrec = super.crearConsulta('TgenFrecuencia', 'Y', 't.nombre', {}, {});
        consultaFrec.cantidad = 100;
        this.addConsultaCatalogos('FRECUENCIAS', consultaFrec, this.solicitudComponent.lfrecuenciainteres, super.llenaListaCatalogo, 'pk');

        const consultaTipoTamortizacion = super.crearConsulta('TcarTipoTablaAmortizacion', 'Y', 't.nombre', {}, {});
        consultaTipoTamortizacion.cantidad = 100;
        this.addConsultaCatalogos('TIPOTABLAAMORTIZACION', consultaTipoTamortizacion, this.solicitudComponent.ltablaamortizacion, super.llenaListaCatalogo, 'pk');

        const consultaBaseCalculo = super.crearConsulta('TgenBaseCalculo', 'Y', 't.nombre', {}, {});
        consultaBaseCalculo.cantidad = 100;
        this.addConsultaCatalogos('BASECALCULO', consultaBaseCalculo, this.solicitudComponent.lbasecalculo, super.llenaListaCatalogo, 'pk');

        const mfiltrosClaseCred: any = { 'pk_ccatalogo': 207, 'activo': true };
        const consultaClaseCred = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', mfiltrosClaseCred, {});
        consultaClaseCred.cantidad = 50;
        this.addConsultaCatalogos('CLASECREDITO', consultaClaseCred, this.datosComponent.lclasecredito, super.llenaListaCatalogo, 'pk.cdetalle');

        const mfiltrosDestino: any = { 'pk_ccatalogo': 9366 };
        const consultaDestino = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', mfiltrosDestino, {});
        consultaDestino.cantidad = 50;
        this.addConsultaCatalogos('DESTINOFIN', consultaDestino, this.datosComponent.ldestinofinanciero, super.llenaListaCatalogo, 'pk.cdetalle');

        const consultaClaseGar = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, { pk_ccatalogo: 9380 });
        consultaClaseCred.cantidad = 50;
        this.addConsultaCatalogos('CLASEGARANTIA', consultaClaseGar, this.solicitudComponent.lclasegarantia, super.llenaListaCatalogo, 'pk.cdetalle');

        this.ejecutarConsultaCatalogos();
    }

    public llenarTipoProducto(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
        this.componentehijo.solicitudComponent.ltipoproductototal = pListaResp;
    }


    descargarReporteTablaPagos(): void {
        this.jasper.nombreReporteJasper = '7/tablaamortizacion.jasper';
        this.jasper.nombreArchivo = 'TABLA_PAGOS_' + this.tcaroperacion.pk;

        // Agregar parametros
        this.jasper.parametros.coperacion = this.tcaroperacion.pk;
        this.jasper.parametros.sucursal = this.appService.dtoServicios.mradicacion.nsucursal;
        this.jasper.parametros.oficina = this.appService.dtoServicios.mradicacion.nagencia;
        this.jasper.parametros.moneda = this.solicitudComponent.registro.mdatos.nmoneda;
        this.jasper.parametros.cuotas = this.tcaroperacion.numerocuotas;
        this.jasper.parametros.monto = Number(this.tcaroperacion.monto.toFixed(2));
        this.jasper.parametros.tasa = this.tcaroperacion.tasa;
        this.jasper.parametros.frecuencia = this.tcaroperacion.mdatos.nfrecuencia;
        this.jasper.parametros.eslegal = true;

        this.jasper.generaReporteCore();
    }

    descargarReportePagare(): void {
        this.jasperpagare.nombreReporteJasper = '7/pagare.jasper';
        this.jasperpagare.nombreArchivo = 'PAGARE_' + this.tcaroperacion.pk;

        // Agregar parametros
        this.jasperpagare.parametros.coperacion = this.tcaroperacion.pk;

        this.jasperpagare.generaReporteCore();
    }

    descargarReporteAuthDebito(): void {
        this.jasperauthdeb.nombreReporteJasper = '7/autorizacion_debito.jasper';
        this.jasperauthdeb.nombreArchivo = 'AUTH_DEBITO_' + this.tcaroperacion.pk;

        // Agregar parametros
        this.jasperauthdeb.parametros.coperacion = this.tcaroperacion.pk;

        this.jasperauthdeb.generaReporteCore();
    }

    descargarReporteAuthDonacion(): void {
        this.jasperauthdon.nombreReporteJasper = '7/autorizacion_donacion.jasper';
        this.jasperauthdon.nombreArchivo = 'AUTH_DONACION_' + this.tcaroperacion.pk;

        // Agregar parametros
        this.jasperauthdon.parametros.coperacion = this.tcaroperacion.pk;

        this.jasperauthdon.generaReporteCore();
    }

    descargarReporteNotificacion(): void {
        this.jaspernotificacion.nombreReporteJasper = '7/notificacion.jasper';
        this.jaspernotificacion.nombreArchivo = 'NOTIFICACION_' + this.tcaroperacion.pk;

        // Agregar parametros
        this.jaspernotificacion.parametros.coperacion = this.tcaroperacion.pk;

        this.jaspernotificacion.generaReporteCore();
    }

    descargarReporteLiquidacion(): void {
        this.jasperliquidacion.nombreReporteJasper = '7/liquidacion.jasper';
        this.jasperliquidacion.nombreArchivo = 'LIQUIDACION_' + this.tcaroperacion.pk;

        // Agregar parametros
        this.jasperliquidacion.parametros.coperacion = this.tcaroperacion.pk;

        this.jasperliquidacion.generaReporteCore();
    }

    descargarReporteLavado(): void {
        this.lavado.nombreReporteJasper = '7/licitud_fondos_desembolso.jasper';
        this.lavado.nombreArchivo = 'LICITUD_FONDOS_DESEMBOLSO_' + this.tcaroperacion.pk;

        // Agregar parametros
        this.lavado.parametros.coperacion = this.tcaroperacion.pk;

        this.lavado.generaReporteCore();
    }

    descargarReporteResidenciaFiscal(): void {
        this.fiscal.encerar();
        this.fiscal.nombreReporteJasper = '7/residenciafiscal.jasper';
        this.fiscal.nombreArchivo = 'RESIDENCIA_FISCAL_' + this.tcaroperacion.pk;

        // Agregar parametros
        this.fiscal.parametros.coperacion = this.tcaroperacion.pk;
        this.fiscal.parametros.cpersona = this.tcaroperacion.cpersona;

        this.fiscal.generaReporteCore();
    }

    descargarReporteSolicitud(): void {

        if (this.solicitudComponent.registro.mdatos.tipodepersona === 'N') {
            this.solicitud.nombreReporteJasper = '7/solicitudcredito.jasper';
        } else {
            this.solicitud.nombreReporteJasper = '7/solicitudcreditojuridico.jasper';
        }
        this.solicitud.encerar();
        this.solicitud.nombreArchivo = 'SOLICITUD_' + this.tcaroperacion.pk + '_' + this.tcaroperacion.csolicitud;

        // Agregar parametros
        this.solicitud.parametros.coperacion = this.tcaroperacion.pk;
        this.solicitud.parametros.cpersona = this.tcaroperacion.cpersona + '|long';;
        this.solicitud.parametros.csolicitud = this.tcaroperacion.csolicitud + '|long';;

        this.solicitud.generaReporteCore();
    }

    descargarReporteSeguroDesgravamen(): void {
        this.solicitud.encerar();
        this.solicitud.nombreReporteJasper = '7/aporte_patrimonial1.jasper';
        this.solicitud.nombreArchivo = 'APORTE_PATRIMONIAL_' + this.tcaroperacion.pk + '_' + this.tcaroperacion.csolicitud;

        // Agregar parametros
        this.solicitud.parametros.cpersona = this.tcaroperacion.cpersona + '|long';
        this.solicitud.parametros.coperacion = this.tcaroperacion.pk;

        this.solicitud.generaReporteCore();
    }
}
