import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';

import { DatosGeneralesComponent } from '../tab/datosgenerales/componentes/_datosGenerales.component';
import { PremioComponent } from '../../../premio/componentes/premio.component';
import { SolicitudComponent } from '../tab/datosgenerales/componentes/_solicitud.component';
import { TablaAmortizacionComponent } from '../tab/tablaamortizacion/componentes/_tablaAmortizacion.component';
import { LovOperPlazoComponent } from '@cima/modulos/plazo/lov/oper/componentes/lov.operPlazo.component';

import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../../util/componentes/jasper/jasper.module';
import { TreeTableModule } from 'primeng/treetable';


@Component({
    selector: 'app-renovacion-premio',
    templateUrl: 'renovacionPremio.html',
    standalone: true,
    imports: [SharedModule, TreeTableModule, JasperModule, PremioComponent, LovOperPlazoComponent, TablaAmortizacionComponent,
        SolicitudComponent, DatosGeneralesComponent],
})
export class RenovacionPremioComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;


    @ViewChild(LovOperPlazoComponent, { static: false })
    private lovOperacion: LovOperPlazoComponent;

    @ViewChild(DatosGeneralesComponent, { static: true })
    datosGeneralesComponent: DatosGeneralesComponent;

    @ViewChild(SolicitudComponent, { static: true })
    solicitudComponent: SolicitudComponent;

    @ViewChild(PremioComponent, { static: false })
    premioComponent: PremioComponent;

    @ViewChild(TablaAmortizacionComponent, { static: false })
    tablaAmortizacionComponent: TablaAmortizacionComponent;


    @ViewChild('tblapagos', { static: false })
    public jasper: JasperComponent;

    @ViewChild('certdep', { static: false })
    public jasperpagare: JasperComponent;

    @ViewChild('fiscal', { static: false })
    public fiscal: JasperComponent;

    @ViewChild('lavado', { static: false })
    public lavado: JasperComponent;

    private tplaoperacion = null;
    public montoPDF: number = 0;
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

    public iniciosolicitud = false;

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
    }

    ngAfterViewInit() {
        this.lovOperacion.buscarporcuenta = false;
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

        this.solicitudComponent.consultar();
        this.tablaAmortizacionComponent.consultar();

        const mfiltrosoperacion = {};
        mfiltrosoperacion['pk'] = this.mcampos.coperacion;
        const consultaOpe = super.crearConsulta('TplaOperacion', 'N', 't.pk', mfiltrosoperacion, null);
        consultaOpe.addSubquery('TgenFrecuencia', 'nombre', 'nfrecuencia', 'i.pk = t.cfrecuecia');
        consultaOpe.addSubquery('TgenEspecieControl', 'numespecie', 'numeroespecie', "i.coperacion=t.pk and i.vigente=true and i.ctipoespecie = 'DPFCERT'");
        this.addConsultaPorAlias('TPLAOPERACION', consultaOpe);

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

        const valorParametro = {};
        valorParametro['pk.codigo'] = 'FECHA_LICITUD_ACTUALIZACION';
        const consultaParamFechaLicitud = super.crearConsulta('TgenParametros', 'N', 't.pk', valorParametro, null);
        this.addConsultaPorAlias('FECHAREPORTESLICITUD', consultaParamFechaLicitud);
    }

    private fijarFiltrosConsulta() {
        this.solicitudComponent.mfiltros.coperacion = this.mcampos.coperacion;
        this.solicitudComponent.fijarFiltrosConsulta();

        this.tablaAmortizacionComponent.mfiltros.coperacion = this.mcampos.coperacion;
        this.tablaAmortizacionComponent.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        return this.solicitudComponent.validaFiltrosRequeridos();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {

        if (resp.cod === 'OK') {

            this.tplaoperacion = resp.TPLAOPERACION;

            let montomaximoPermitidoLavadoActivos = resp.TGENPARAMETROS.numero;
            let montoPlazoFijo = this.tplaoperacion.monto;
            this.mcampos.cestatus = resp.TPLAOPERACION.cestatus;

            if (montoPlazoFijo >= montomaximoPermitidoLavadoActivos) {
                this.mostrarLicitudFondos = true;
            }
            if (resp.TPLAOPERACION != undefined) {
                this.datosGeneralesComponent.numeroEspecie = resp.TPLAOPERACION.mdatos.numeroespecie
            }
            let montoPremio = resp.TPLAPARAMETROSPREMIOMONTO.numero;
            let tiempoPremio = resp.TPLAPARAMETROSPREMIOTIEMPO.numero;
            this.porcentajePremioReal = resp.TPLAPARAMETROSPREMIOPORCENTAJE.numero;

            console.log("valor del pdf con premio " + montoPlazoFijo);
            if (montoPlazoFijo >= montoPremio && this.tplaoperacion.plazo >= tiempoPremio) {
                if (resp.TPLAOPERACION.cestatus == "VIG" && resp.TPLAOPERACION.cproducto != 2) {
                    this.mostrararAdvertenciaPremio = true;
                    this.mostrarBotonPremio = true;
                    this.iniciosolicitud = true;
                }
                else {
                    if (resp.TPLAOPERACION.cproducto != 2) {
                        this.mostrarMensajeError("LA OPERACIÓN NO ESTA EN ESTADO VIGENTE PARA APLICAR AL PREMIO");
                    }
                }
            }

            if (typeof (resp.TPLAPARDIAMAXIMOFACTURA) != "undefined") {
                this.diaFacturaParametro = resp.TPLAPARDIAMAXIMOFACTURA.numero;
            }
            if (resp.FECHAREPORTESLICITUD) {
                this.fechaReporteLicitudActualizado = resp.FECHAREPORTESLICITUD?.numero;
            }
        }
    }

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.t = this.tran; // Fija la transaccion original para aprobar la solicitud.

        if (!this.estaVacio(this.mcampos.coperacion)) {
            this.rqMantenimiento.coperacion = this.mcampos.coperacion
        }
        this.rqMantenimiento.monto = this.solicitudComponent.registro.monto;

        if (!this.aplicaPremio) {
            this.mostrarMensajeError('PARA QUE ESTA PÓLIZA REGISTRE EL PREMIO MARQUE LA OPCION "APLICAR PREMIO" ');
            return;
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
        super.grabar({ multiplecommit: false });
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
            this.montoPDF = this.tplaoperacion.monto //- this.operacionunificada.getValorTotalOperacionUnificada();
        }
        else
            this.mostrarDialogoGenerico = false;
    }
    validaGrabar() {
        if (this.solicitudComponent.registro.monto === undefined || this.solicitudComponent.registro.monto < 0) {
            this.mostrarMensajeError('INGRESE MONTO A INVERTIR');
            return false;
        }
        return true;
    }

    public postCommit(resp: any) {
    }
    /**Muestra lov de operaciones de cartera. */
    mostrarLovOperacionPlazo(): void {
        //this.lovOperacion.mcampos.CODIGORENOVADO = 'ESTOESBUENO'
        this.lovOperacion.rqConsulta.OPERACIONESRENOVADAS = 'OPERACIONESRENOVADAS';
        this.lovOperacion.showDialogPersona();
    }

    /**Retorno de lov de operacion. */
    fijarLovOperacionPlazoSelec(reg: any): void {

        this.limpiarMensajes();
        this.mcampos.coperacion = reg.registro.coperacion;
        this.mcampos.cmoneda = reg.registro.cmoneda;
        this.mcampos.csolicitud = reg.registro.csolicitud
        this.consultar();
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

        this.ejecutarConsultaCatalogos();
    }

    public llenarTipoProducto(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
        this.componentehijo.solicitudComponent.ltipoproductototal = pListaResp;
    }

    descargarReporteTablaPagos(): void {
        this.jasper.nombreReporteJasper = '6/tablaamortizacion.jasper';
        this.jasper.nombreArchivo = 'TABLA_PAGOS_' + this.tplaoperacion.pk;
        // Agregar parametros
        this.jasper.parametros.coperacion = this.tplaoperacion.pk;
        this.jasper.parametros.sucursal = this.appService.dtoServicios.mradicacion.nsucursal;
        this.jasper.parametros.oficina = this.appService.dtoServicios.mradicacion.nagencia;
        this.jasper.generaReporteCore();
    }

    descargarReporteLicitudFondos(): void {
        let esLicitudActualizado = this.tplaoperacion.fapertura >= this.fechaReporteLicitudActualizado;
        this.lavado.nombreReporteJasper = (esLicitudActualizado) ? '6/licitudFondosDPF_v2.jasper' : '6/licitudFondosDPF.jasper';
        this.lavado.nombreArchivo = 'LICITUD_FONDOS_DPF_' + this.tplaoperacion.pk;
        // Agregar parametros
        this.lavado.parametros.coperacion = this.tplaoperacion.pk;
        this.lavado.generaReporteCore();
        this.impresoLicitudFondos = true;
    }

    descargarReporteCertificado(): void {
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

    descargarImpresionEspecie(): void {
        this.jasperpagare.nombreReporteJasper = '6/certificado_dep.jasper';
        this.jasperpagare.nombreArchivo = 'CERTIFICADO_' + this.tplaoperacion.pk;
        // Agregar parametros
        this.jasperpagare.parametros.coperacion = this.tplaoperacion.pk;
        this.jasperpagare.generaReporteCore();
    }


    descargarReporteCRS(): void {

        this.jasper.encerar();
        if (this.esPersonaNatural) {
            this.jasper.nombreReporteJasper = '3/residenciafiscalPersonasNaturales.jasper';
            this.jasper.nombreArchivo = 'RESIDENCIA_FISCAL_NATURALES_' + this.solicitudComponent.registro.cpersona;
        }
        if (this.esPersonaJuridica) {
            this.jasper.nombreReporteJasper = '3/residenciafiscalSociedades.jasper';
            this.jasper.nombreArchivo = 'RESIDENCIA_FISCAL_SOCIEDADES_' + this.solicitudComponent.registro.cpersona;
        }
        if (this.jasper.nombreReporteJasper != undefined && this.jasper.nombreReporteJasper != "") {
            this.jasper.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
            this.jasper.parametros.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
            this.jasper.parametros.cpersona = this.solicitudComponent.registro.cpersona + '|long';
            this.jasper.generaReporteCore();
        } else {
            this.mostrarMensajeError("PERSONA NO POSEE DEFINITO EL TIPO DE PERSONA")
        }
    }

}
