import { AdquisicionProveedorOrdenCompraComponent } from '@cima/modulos/compras/ordencompra/originacion/ingresoordencompra/submodulos/infgeneral/componentes/_adquisicionProveedor.component';
import { InformacionGeneralOrdenCompraComponent } from '@cima/modulos/compras/ordencompra/originacion/ingresoordencompra/submodulos/infgeneral/componentes/_informacionGeneral.component';
import { PersonaDetalleOrdenCompraComponent } from '@cima/modulos/compras/ordencompra/originacion/ingresoordencompra/submodulos/infgeneral/componentes/_personaDetalle.component';
import { PersonaNaturalOrdenCompraComponent } from '@cima/modulos/compras/ordencompra/originacion/ingresoordencompra/submodulos/infgeneral/componentes/_personaNatural.component';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ConfirmationService } from 'primeng/api';
import { OrdenCompraComponent } from '@cima/modulos/compras/ordencompra/originacion/ingresoordencompra/submodulos/orden/componentes/_ordenCompra.component';
import { OrdenCompraDetalleComponent } from '@cima/modulos/compras/ordencompra/originacion/ingresoordencompra/submodulos/orden/componentes/_ordenCompraDetalle.component';
import { RetencionOrdenCompraComponent } from '@cima/modulos/compras/ordencompra/originacion/ingresoordencompra/submodulos/retencion/componentes/_retencion.component';
import { RetencionConsolidadoOrdenCompraComponent } from '@cima/modulos/compras/ordencompra/originacion/ingresoordencompra/submodulos/retencion/componentes/_retencionConsolidado.component';
import { RetencionDetalleOrdenCompraComponent } from '@cima/modulos/compras/ordencompra/originacion/ingresoordencompra/submodulos/retencion/componentes/_retencionDetalle.component';
import { LovOrdenCompraComponent } from '@cima/modulos/compras/lov/ordencompra/componentes/lov.ordenCompra.component';
import { RegistraAnticipoComponent } from '../submodulos/registraanticipo/componentes/_registraAnticipo.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { DataViewModule } from 'primeng/dataview';

@Component({
    selector: 'app-registrar-anticipo-orden',
    templateUrl: 'registrarAnticipoOrden.html',
    standalone: true,
    imports: [SharedModule, InformacionGeneralOrdenCompraComponent, PersonaDetalleOrdenCompraComponent, PersonaNaturalOrdenCompraComponent, AdquisicionProveedorOrdenCompraComponent,
        OrdenCompraComponent, OrdenCompraDetalleComponent, RetencionOrdenCompraComponent, RetencionDetalleOrdenCompraComponent, RetencionConsolidadoOrdenCompraComponent, DataViewModule, LovOrdenCompraComponent, RegistraAnticipoComponent]
})
export class RegistrarAnticipoOrdenComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(PersonaDetalleOrdenCompraComponent, { static: true })
    personaDetalleComponent: PersonaDetalleOrdenCompraComponent;

    @ViewChild(InformacionGeneralOrdenCompraComponent, { static: true })
    informacionGeneralComponent: InformacionGeneralOrdenCompraComponent;

    @ViewChild(AdquisicionProveedorOrdenCompraComponent, { static: true })
    adquisicionProveedorComponent: AdquisicionProveedorOrdenCompraComponent;

    @ViewChild(OrdenCompraComponent, { static: true })
    orden: OrdenCompraComponent;

    @ViewChild(OrdenCompraDetalleComponent, { static: true })
    detalle: OrdenCompraDetalleComponent;

    @ViewChild(RetencionOrdenCompraComponent, { static: true })
    retencion: RetencionOrdenCompraComponent;

    @ViewChild(RetencionConsolidadoOrdenCompraComponent, { static: true })
    retencionConsolidado: RetencionConsolidadoOrdenCompraComponent;

    @ViewChild(RetencionDetalleOrdenCompraComponent, { static: true })
    retencionDetalle: RetencionDetalleOrdenCompraComponent;

    @ViewChild(RegistraAnticipoComponent, { static: true })
    registraanticipo: RegistraAnticipoComponent;

    @ViewChild(LovOrdenCompraComponent, { static: true })
    lovorden: LovOrdenCompraComponent;

    public cordencompra_pk = null;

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
        if (this.estaVacio(this.mcampos.cpersonaproveedor)) {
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

        const conComprobante = this.orden.crearDtoConsulta();
        this.addConsultaPorAlias(this.orden.alias, conComprobante);

        const conDetalle = this.detalle.crearDtoConsulta();
        this.addConsultaPorAlias(this.detalle.alias, conDetalle);

        const conDetalleImpuesto = this.detalle.impuestos.crearDtoConsulta();
        this.addConsultaPorAlias(this.detalle.impuestos.alias, conDetalleImpuesto);

        const conRetencionConsolidado = this.retencionConsolidado.crearDtoConsulta();
        this.addConsultaPorAlias(this.retencionConsolidado.alias, conRetencionConsolidado);

        const conRetencionDetalle = this.retencionDetalle.crearDtoConsulta();
        this.addConsultaPorAlias(this.retencionDetalle.alias, conRetencionDetalle);

        const conRegistraPago = this.registraanticipo.crearDtoConsulta();
        this.addConsultaPorAlias(this.registraanticipo.alias, conRegistraPago);
    }

    private fijarFiltrosConsulta() {
        this.personaDetalleComponent.mfiltros.pk_cpersona = this.mcampos.cpersonaproveedor;
        this.adquisicionProveedorComponent.mfiltros.pk_cpersona = this.mcampos.cpersonaproveedor;
        this.orden.mfiltros.pk_cordencompra = this.mcampos.cordencompra;
        this.detalle.mfiltros.pk_cordencompra = this.mcampos.cordencompra;
        this.detalle.impuestos.mfiltros.pk_cordencompra = this.mcampos.cordencompra;
        this.retencionConsolidado.mfiltros.pk_cordencompra = this.mcampos.cordencompra;
        this.retencionDetalle.mfiltros.pk_cordencompra = this.mcampos.cordencompra;
        this.registraanticipo.mfiltros.cordencompra = this.mcampos.cordencompra;

        this.personaDetalleComponent.fijarFiltrosConsulta();
        this.adquisicionProveedorComponent.fijarFiltrosConsulta();
        this.orden.fijarFiltrosConsulta();
        this.detalle.fijarFiltrosConsulta();
        this.detalle.impuestos.fijarFiltrosConsulta();
        this.retencionConsolidado.fijarFiltrosConsulta();
        this.retencionDetalle.fijarFiltrosConsulta();
        this.registraanticipo.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        return this.personaDetalleComponent.validaFiltrosRequeridos();
    }

    public postQuery(resp: any) {
        this.personaDetalleComponent.postQuery(resp);
        this.adquisicionProveedorComponent.postQuery(resp);
        this.orden.postQuery(resp);
        this.detalle.postQuery(resp);
        this.detalle.impuestos.postQuery(resp);
        this.retencionConsolidado.postQuery(resp);
        this.retencionDetalle.postQuery(resp);
        this.registraanticipo.postQuery(resp);
        this.detalle.calcularTotalFacturaConsulta();
    }

    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.cordencompra_pk = this.orden.registro.pk.cordencompra;
        super.addMantenimientoPorAlias(this.registraanticipo.alias, this.registraanticipo.getMantenimiento(1));

        super.grabar();
    }

    validaGrabar() {
        return this.registraanticipo.validaGrabar();
    }

    public crearDtoMantenimiento() {
        // No existe para el padre
    }

    public postCommit(resp: any) {
        this.registraanticipo.postCommit(resp, this.getDtoMantenimiento(this.registraanticipo.alias));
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
        this.addConsultaCatalogos('TIPOPAGO', consTipoPago, this.registraanticipo.ltipopago, super.llenaListaCatalogo, 'pk');

        const consultaInsFin = super.crearConsulta('TcajBanco', 'Y', 't.nombre', null, null, { activo: 1 });
        consultaInsFin.cantidad = 500;
        this.addConsultaCatalogos('BANCOS', consultaInsFin, this.registraanticipo.linstfinanciera, super.llenaListaCatalogo, 'pk');

        const consCuentasBancos = super.crearConsulta('TcajBancoCuentas', 'Y', 'pk.numerocuenta', null, null, { activo: 1 });
        consCuentasBancos.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.csucursal=t.csucursal');
        consCuentasBancos.cantidad = 500;
        this.addConsultaCatalogos('CUENTASBANCO', consCuentasBancos, null, null);


        const consultaTipoCuenta = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 14 }, { cdetalle: `in('1' ,'2')` }, {});
        consultaTipoCuenta.cantidad = 500;
        this.addConsultaCatalogos('TIPOCUENTA', consultaTipoCuenta, this.registraanticipo.ltipocuenta, super.llenaListaCatalogo, 'pk.cdetalle');

        const conEstadoPago = super.crearConsulta('TadqEstadoPago', 'Y', 't.nombre', null, null);
        conEstadoPago.cantidad = 20;
        this.addConsultaCatalogos('ESTADOPAGO', conEstadoPago, this.registraanticipo.lestadopago, super.llenaListaCatalogo, 'pk');

        const consformapago = super.crearConsulta('TadqTipoPago', 'Y', 't.nombre', null, { 'pk': 'not in(4)' });
        consformapago.cantidad = 50;
        this.addConsultaCatalogos('FORMASPAGO', consformapago, this.orden.lformapago, super.llenaListaCatalogo, 'pk', null, false);

        const consParamBcelocal = super.crearConsulta('TadqParametros', 'N', '', null, null, { pk_codigo: 'CBANCO_BCE_LOCAL' });
        consParamBcelocal.cantidad = 1;
        this.addConsultaCatalogos('BANCOBCE', consParamBcelocal, null, super.llenaListaCatalogo, 'pk.codigo');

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

        this.registraanticipo.lcuentasbancototal = resp.CUENTASBANCO;
        if (resp.BANCOBCE) {
            this.mcampos.cbancobce = resp.BANCOBCE.numero;
        }
    }

    mostrarLovOrdenCompra(): void {
        this.lovorden.mfiltrosigual.cestadoorden = 'APR';
        this.lovorden.showDialog();
    }

    fijarLovOrdenCompra(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cpersonaproveedor = reg.registro.cpersonaproveedor;
            this.mcampos.cordencompra = reg.registro.pk.cordencompra;
            this.mcampos.nproveedor = reg.registro.mdatos.nproveedor;
            this.consultar();
        }
    }
}
