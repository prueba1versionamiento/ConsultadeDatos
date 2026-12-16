import { RetencionComponent } from '@cima/modulos/compras/originacion/ingresocompra/submodulos/retencion/componentes/_retencion.component';
import { ComprobanteCompraDetalleComponent } from '@cima/modulos/compras/originacion/ingresocompra/submodulos/comprobante/componentes/_comprobanteCompraDetalle.component';
import { ComprobanteCompraComponent } from '@cima/modulos/compras/originacion/ingresocompra/submodulos/comprobante/componentes/_comprobanteCompra.component';
import { AdquisicionProveedorComponent } from '@cima/modulos/compras/originacion/ingresocompra/submodulos/infgeneral/componentes/_adquisicionProveedor.component';
import { InformacionGeneralComponent } from '@cima/modulos/compras/originacion/ingresocompra/submodulos/infgeneral/componentes/_informacionGeneral.component';
import { PersonaDetalleComponent } from '@cima/modulos/compras/originacion/ingresocompra/submodulos/infgeneral/componentes/_personaDetalle.component';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ConfirmationService } from 'primeng/api';
import { LovComprobanteCompraComponent } from '@cima/modulos/compras/lov/comprobantes/componentes/lov.comprobanteCompra.component';
import { RetencionDetalleComponent } from '@cima/modulos/compras/originacion/ingresocompra/submodulos/retencion/componentes/_retencionDetalle.component';
import { RetencionConsolidadoComponent } from '@cima/modulos/compras/originacion/ingresocompra/submodulos/retencion/componentes/_retencionConsolidado.component';
import { RegistraPagoComponent } from '../submodulos/registrapago/componentes/_registraPago.component';
import { ComprobanteTotalesComponent } from '@cima/modulos/compras/contabilizacion/registrocontablecompra/submodulos/comprobantetotales/componentes/_comprobanteTotales.component';
import { PersonaNaturalComponent } from '@cima/modulos/compras/originacion/ingresocompra/submodulos/infgeneral/componentes/_personaNatural.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { DataViewModule } from 'primeng/dataview';

@Component({
    selector: 'app-registrar-pago-compra',
    templateUrl: 'registrarPagoCompra.html',
    standalone: true,
    imports: [SharedModule, InformacionGeneralComponent, PersonaDetalleComponent, PersonaNaturalComponent, AdquisicionProveedorComponent, ComprobanteCompraComponent, ComprobanteCompraDetalleComponent,
        RetencionComponent, RetencionConsolidadoComponent, RetencionDetalleComponent, DataViewModule, LovComprobanteCompraComponent, ComprobanteTotalesComponent, RegistraPagoComponent],
})
export class RegistrarPagoCompraComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(PersonaDetalleComponent, { static: true })
    personaDetalleComponent: PersonaDetalleComponent;

    @ViewChild(InformacionGeneralComponent, { static: true })
    informacionGeneralComponent: InformacionGeneralComponent;

    @ViewChild(AdquisicionProveedorComponent, { static: true })
    adquisicionProveedorComponent: AdquisicionProveedorComponent;

    @ViewChild(ComprobanteCompraComponent, { static: true })
    comprobante: ComprobanteCompraComponent;

    @ViewChild(ComprobanteCompraDetalleComponent, { static: true })
    detalle: ComprobanteCompraDetalleComponent;

    @ViewChild(RetencionComponent, { static: true })
    retencion: RetencionComponent;

    @ViewChild(RetencionConsolidadoComponent, { static: true })
    retencionConsolidado: RetencionConsolidadoComponent;

    @ViewChild(RetencionDetalleComponent, { static: true })
    retencionDetalle: RetencionDetalleComponent;

    @ViewChild(RegistraPagoComponent, { static: true })
    registrapago: RegistraPagoComponent;

    @ViewChild(ComprobanteTotalesComponent, { static: true })
    totales: ComprobanteTotalesComponent;

    @ViewChild(LovComprobanteCompraComponent, { static: true })
    lovComprobantes: LovComprobanteCompraComponent;

    public cfactura_compra_pk = null;

    public cretencion_pk = null;

    public ccomprobante = null;

    constructor(router: Router, appService: AppService, public route: ActivatedRoute, private confirmationService: ConfirmationService) {
        super(router, appService, 'ABSTRACT', 'INGRESOCOMPROBANTE', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros, this.route);
    }

    ngAfterViewInit() {
        this.detalle.habilitaringresodetalle = false;
        this.informacionGeneralComponent.accionesEditar.mostrarEditar = false;
        this.informacionGeneralComponent.editarorg = false;
        this.consultarCatalogos();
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
        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeError('PERSONA REQUERIDA');
            return;
        }
        this.crearDtoConsulta();
        super.consultar();
    }

    consultarAnterior() {
    }

    consultarSiguiente() {
    }

    public crearDtoConsulta() {
        this.fijarFiltrosConsulta();

        const conPersonaDetalle = this.personaDetalleComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaDetalleComponent.alias, conPersonaDetalle);

        const conAdquisicionProveedor = this.adquisicionProveedorComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.adquisicionProveedorComponent.alias, conAdquisicionProveedor);

        const conComprobante = this.comprobante.crearDtoConsulta();
        this.addConsultaPorAlias(this.comprobante.alias, conComprobante);

        const conDetalle = this.detalle.crearDtoConsulta();
        this.addConsultaPorAlias(this.detalle.alias, conDetalle);

        const conDetalleImpuesto = this.detalle.impuestos.crearDtoConsulta();
        this.addConsultaPorAlias(this.detalle.impuestos.alias, conDetalleImpuesto);

        const conRetencionConsolidado = this.retencionConsolidado.crearDtoConsulta();
        this.addConsultaPorAlias(this.retencionConsolidado.alias, conRetencionConsolidado);

        const conRetencionDetalle = this.retencionDetalle.crearDtoConsulta();
        this.addConsultaPorAlias(this.retencionDetalle.alias, conRetencionDetalle);

        const conRegistraPago = this.registrapago.crearDtoConsulta();
        this.addConsultaPorAlias(this.registrapago.alias, conRegistraPago);

        const conTotales = this.totales.crearDtoConsulta();
        this.addConsultaPorAlias(this.totales.alias, conTotales);
    }

    private fijarFiltrosConsulta() {
        this.personaDetalleComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.adquisicionProveedorComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.comprobante.mfiltros.pk_cfacturacompra = this.mcampos.ccomprobante;
        this.detalle.mfiltros.pk_cfacturacompra = this.mcampos.ccomprobante;
        this.detalle.impuestos.mfiltros.pk_cfacturacompra = this.mcampos.ccomprobante;
        this.retencionConsolidado.mfiltros.pk_cfacturacompra = this.mcampos.ccomprobante;
        this.retencionDetalle.mfiltros.pk_cfacturacompra = this.mcampos.ccomprobante;
        this.registrapago.mfiltros.cfacturacompra = this.mcampos.ccomprobante;
        this.totales.mfiltros.pk_cfacturacompra = this.mcampos.ccomprobante;

        this.personaDetalleComponent.fijarFiltrosConsulta();
        this.adquisicionProveedorComponent.fijarFiltrosConsulta();
        this.comprobante.fijarFiltrosConsulta();
        this.detalle.fijarFiltrosConsulta();
        this.detalle.impuestos.fijarFiltrosConsulta();
        this.retencionConsolidado.fijarFiltrosConsulta();
        this.retencionDetalle.fijarFiltrosConsulta();
        this.registrapago.fijarFiltrosConsulta();
        this.totales.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        return this.personaDetalleComponent.validaFiltrosRequeridos();
    }

    public postQuery(resp: any) {
        this.personaDetalleComponent.postQuery(resp);
        this.adquisicionProveedorComponent.postQuery(resp);
        this.comprobante.postQuery(resp);
        this.detalle.postQuery(resp);
        this.detalle.impuestos.postQuery(resp);
        this.retencionConsolidado.postQuery(resp);
        this.retencionDetalle.postQuery(resp);
        this.registrapago.postQuery(resp);
        this.totales.postQuery(resp);
    }

    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento

        this.rqMantenimiento.cfactura = this.comprobante.registro.pk.cfacturacompra;

        super.addMantenimientoPorAlias(this.registrapago.alias, this.registrapago.getMantenimiento(1));

        super.grabar();
    }

    validaGrabar() {
        return this.registrapago.validaGrabar();
    }

    public crearDtoMantenimiento() {
        // No existe para el padre
    }

    public postCommit(resp: any) {
        this.registrapago.postCommit(resp, this.getDtoMantenimiento(this.registrapago.alias));
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaImpuestos = super.crearConsulta('TtrbImpuesto', 'Y', 't.pk', null, null);
        consultaImpuestos.cantidad = 40;
        this.addConsultaCatalogos('IMPUESTOS', consultaImpuestos, null, super.llenaListaCatalogo, 'pk');

        const consultaProveedor = super.crearConsulta('TtrbContribuyente', 'N', 't.pk', { pk_cpersona: 0 }, null);
        consultaProveedor.cantidad = 1;
        consultaProveedor.addSubquery('TperPersonaDetalle', 'nombre', 'nproveedor', 'i.pk.cpersona=t.pk.cpersona');
        consultaProveedor.addSubquery('TtrbTipoContribuyente', 'nombre', 'ntipocontribuyente', 'i.pk=t.ctipocontribuyente');
        consultaProveedor.addSubqueryPorSentencia('select tr.nombre from TtrbTipoRegimen tr where tr.pk = (select tc.ctiporegimen from TtrbTipoContribuyente tc where tc.pk=t.ctipocontribuyente)', 'ntiporegimen');
        this.addConsultaCatalogos('PROVEEDORCOMPRA', consultaProveedor, null, super.llenaListaCatalogo, 'pk');

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.pk.csucursal', {}, {});
        consultaSucursal.cantidad = 100;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.informacionGeneralComponent.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

        const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
        consultaAgencia.cantidad = 500;
        this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.informacionGeneralComponent.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);

        const consultaSustento = super.crearConsulta('TtrbSustentoTributario', 'Y', 't.pk', null, null);
        consultaSustento.cantidad = 50;
        this.addConsultaCatalogos('TIPOSUSTENTOTRIBUTARIO', consultaSustento, this.informacionGeneralComponent.ltiposustento, super.llenaListaCatalogo, 'pk');


        const consTipoPago = super.crearConsulta('TadqTipoPago', 'Y', 't.nombre', null, null, null);
        consTipoPago.cantidad = 40;
        this.addConsultaCatalogos('TIPOPAGO', consTipoPago, this.registrapago.ltipopago, super.llenaListaCatalogo, 'pk');

        const consultaInsFin = super.crearConsulta('TcajBanco', 'Y', 't.nombre', null, null, { activo: 1 });
        consultaInsFin.cantidad = 500;
        this.addConsultaCatalogos('BANCOS', consultaInsFin, this.registrapago.linstfinanciera, super.llenaListaCatalogo, 'pk');

        const consCuentasBancos = super.crearConsulta('TcajBancoCuentas', 'Y', 'pk.numerocuenta', null, null, { activo: 1 });
        consCuentasBancos.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.csucursal=t.csucursal');
        consCuentasBancos.cantidad = 500;
        this.addConsultaCatalogos('CUENTASBANCO', consCuentasBancos, null, null);

        const consultaInsFinSpiPart = super.crearConsulta('TcomSpiParticipantes', 'Y', 't.nombre', {}, {}, {});
        consultaInsFinSpiPart.cantidad = 500;
        this.addConsultaCatalogos('INSFINAN', consultaInsFinSpiPart, this.registrapago.linstfinancieradest, super.llenaListaCatalogo, 'pk');

        const consultaTipoCuenta = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 14 }, { cdetalle: `in('1' ,'2')` }, {});
        consultaTipoCuenta.cantidad = 500;
        this.addConsultaCatalogos('TIPOCUENTA', consultaTipoCuenta, this.registrapago.ltipocuenta, super.llenaListaCatalogo, 'pk.cdetalle');

        const conEstadoPago = super.crearConsulta('TadqEstadoPago', 'Y', 't.nombre', null, null);
        conEstadoPago.cantidad = 20;
        this.addConsultaCatalogos('ESTADOPAGO', conEstadoPago, this.registrapago.lestadopago, super.llenaListaCatalogo, 'pk');

        const consformapago = super.crearConsulta('TadqTipoPago', 'Y', 't.nombre', null, null);
        consformapago.cantidad = 50;
        this.addConsultaCatalogos('FORMASPAGO', consformapago, this.comprobante.lformapago, super.llenaListaCatalogo, 'pk', null, false);

        const consParamBcelocal = super.crearConsulta('TadqParametros', 'N', '', null, null, { pk_codigo: 'CBANCO_BCE_LOCAL' });
        consParamBcelocal.cantidad = 1;
        this.addConsultaCatalogos('BANCOBCE', consParamBcelocal, null, super.llenaListaCatalogo, 'pk.codigo');

        const consParamBancoDaqui = super.crearConsulta('TadqParametros', 'N', '', null, null, { pk_codigo: 'CBANCO_COOP_SPI' });
        consParamBancoDaqui.cantidad = 1;
        this.addConsultaCatalogos('BANCODAQUI', consParamBancoDaqui, null, super.llenaListaCatalogo, 'pk.codigo');

        this.ejecutarConsultaCatalogos();
    }

    public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
        componente.informacionGeneralComponent.lagenciastotal = pListaResp;
    }

    fijarListaAgencias(csucursal: any) {
        this.informacionGeneralComponent.lagencias = [];
        for (const i in this.informacionGeneralComponent.lagenciastotal) {
            if (this.informacionGeneralComponent.lagenciastotal.hasOwnProperty(i)) {
                const reg: any = this.informacionGeneralComponent.lagenciastotal[i];
                if (reg !== undefined && reg.value !== null && reg.pk.csucursal === Number(csucursal)) {
                    this.informacionGeneralComponent.lagencias.push({ label: reg.nombre, value: reg.pk.cagencia });
                }
            }
        }
    }

    postQueryCatalogos(resp) {
        let proveedor = resp.PROVEEDORCOMPRA;
        if (this.estaVacio(proveedor)) {
            this.mostrarMensajeError('NO SE ENCUENTRA PARAMETRIZADO LA INFORMACIÓN DEL COMPRADOR: TIPO DE CONTRIBUYENTE EMPRESA');
        } else {
            this.informacionGeneralComponent.mcampos.ncomprador = proveedor.mdatos.nproveedor;
            this.retencionConsolidado.mcampos.ctipocontribuyentecomprador = proveedor.ctipocontribuyente;
            this.informacionGeneralComponent.mcampos.ntiporegimencomprador = proveedor.mdatos.ntiporegimen;
            this.informacionGeneralComponent.mcampos.ntipocontribuyentecomprador = proveedor.mdatos.ntipocontribuyente;
        }

        this.registrapago.lcuentasbancototal = resp.CUENTASBANCO;
        if (resp.BANCOBCE) {
            this.mcampos.cbancobce = resp.BANCOBCE.numero;
        }
        if (resp.BANCODAQUI) {
            this.mcampos.cbancodaqui = resp.BANCODAQUI.numero;
        }
    }

    mostrarLovComprobante(): void {
        // this.lovComprobantes.mfiltrosesp.cestatus = "in('CON', 'ABN')";
        this.lovComprobantes.filtrarListaEstado(['CON', 'ABN']);
        this.lovComprobantes.mfiltrosigual.esreembolso = false;
        this.lovComprobantes.mfiltrosigual.cmodulo = 17;
        this.lovComprobantes.showDialog();
    }

    fijarLovComprobante(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cpersona = reg.registro.cpersonaproveedor;
            this.mcampos.ccomprobante = reg.registro.pk.cfacturacompra;
            this.mcampos.numcomprobante = reg.registro.numcomprobante;
            this.mcampos.nproveedor = reg.registro.mdatos.nproveedor;
            this.mcampos.ntipocomprobante = reg.registro.mdatos.ntipocomprobante;
            this.consultar();
        }
    }
}
