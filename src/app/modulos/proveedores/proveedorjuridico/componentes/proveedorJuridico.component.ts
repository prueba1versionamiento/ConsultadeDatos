import { LovProveedoresComponent } from '@cima/modulos/proveedores/lov/proveedores/componentes/lov.proveedores.component';
import { AdquisicionProveedorComponent } from './_adquisicionProveedor.component';
import { InformacionFinancieraProveedorComponent } from './../../proveedornatural/submodulos/inffinanciera/componentes/_informacionFinanciera.component';
import { PersonaDireccionComponent } from '../../proveedornatural/submodulos/direccion/componentes/_personaDireccion.component';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { PersonaJuridicaComponent } from './_personaJuridica.component';
import { PersonaDetalleComponent } from './_personaDetalle.component';
import { InformacionGeneralComponent } from './_informacionGeneral.component';
import { ConfirmationService } from 'primeng/api';
import { ProductosProveedorComponent } from '../../proveedornatural/submodulos/productos/componentes/productosProveedor.component';
import { TipoPagoProveedorComponent } from '../../proveedornatural/submodulos/tipopago/componentes/_tipoPago.component';
import { PersonaRefComercialComponent } from '../../proveedornatural/submodulos/refcomercial/componentes/_personaRefComercial.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { CxpProveedorModule } from '../../proveedornatural/submodulos/cuentasxpagar/_cuentasxpagar.module';

@Component({
    selector: 'app-creacion-proveedor-juridicas',
    templateUrl: 'proveedorJuridico.html',
    standalone: true,
    imports: [SharedModule, PersonaJuridicaComponent, PersonaDetalleComponent, InformacionGeneralComponent, AdquisicionProveedorComponent, LovProveedoresComponent,
        PersonaDireccionComponent, InformacionFinancieraProveedorComponent, TipoPagoProveedorComponent, ProductosProveedorComponent, PersonaRefComercialComponent, CxpProveedorModule],
})
export class ProveedorJuridicoComprasComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(PersonaJuridicaComponent, { static: true })
    personaJuridicaComponent: PersonaJuridicaComponent;

    @ViewChild(PersonaDetalleComponent, { static: true })
    personaDetalleComponent: PersonaDetalleComponent;

    @ViewChild(InformacionGeneralComponent, { static: true })
    informacionGeneralComponent: InformacionGeneralComponent;

    @ViewChild(PersonaDireccionComponent, { static: true })
    personaDireccionComponent: PersonaDireccionComponent;

    @ViewChild(InformacionFinancieraProveedorComponent, { static: true })
    informacionFinancieraComponent: InformacionFinancieraProveedorComponent;

    @ViewChild(PersonaRefComercialComponent, { static: true })
    personaRefComercialComponent: PersonaRefComercialComponent;

    @ViewChild(AdquisicionProveedorComponent, { static: true })
    adquisicionProveedorComponent: AdquisicionProveedorComponent;

    @ViewChild(LovProveedoresComponent, { static: false })
    private lovProveedores: LovProveedoresComponent;

    @ViewChild(TipoPagoProveedorComponent, { static: false })
    tipoPago: TipoPagoProveedorComponent

    @ViewChild(ProductosProveedorComponent, { static: false })
    productos: ProductosProveedorComponent

    public listasnegras: any = [];

    constructor(router: Router, appService: AppService, public route: ActivatedRoute, private confirmationService: ConfirmationService) {
        super(router, appService, 'ABSTRACT', 'CREANATURALES', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros, this.route);
    }

    ngAfterViewInit() {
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
        // Consulta datos.
        const conPersonaJuridica = this.personaJuridicaComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaJuridicaComponent.alias, conPersonaJuridica);

        const conPersonaDetalle = this.personaDetalleComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaDetalleComponent.alias, conPersonaDetalle);

        const conPersonaDireccion = this.personaDireccionComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaDireccionComponent.alias, conPersonaDireccion);

        const conInfFinanciera = this.informacionFinancieraComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.informacionFinancieraComponent.alias, conInfFinanciera);

        const conAdquisicionProveedor = this.adquisicionProveedorComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.adquisicionProveedorComponent.alias, conAdquisicionProveedor)

        const conPersonaRefComercial = this.personaRefComercialComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaRefComercialComponent.alias, conPersonaRefComercial);

        const conTipoPago = this.tipoPago.crearDtoConsulta();
        this.addConsultaPorAlias(this.tipoPago.alias, conTipoPago);

        const conProductos = this.productos.crearDtoConsulta();
        this.addConsultaPorAlias(this.productos.alias, conProductos);
    }

    private fijarFiltrosConsulta() {
        this.personaJuridicaComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.personaDetalleComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.personaDireccionComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.informacionFinancieraComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.adquisicionProveedorComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.personaRefComercialComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.tipoPago.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.productos.mfiltros.pk_cpersonaproveedor = this.mcampos.cpersona;

        this.personaJuridicaComponent.fijarFiltrosConsulta();
        this.personaDetalleComponent.fijarFiltrosConsulta();
        this.personaDireccionComponent.fijarFiltrosConsulta();
        this.informacionFinancieraComponent.fijarFiltrosConsulta();
        this.adquisicionProveedorComponent.fijarFiltrosConsulta();
        this.personaRefComercialComponent.fijarFiltrosConsulta();
        this.tipoPago.fijarFiltrosConsulta();
        this.productos.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        return this.personaJuridicaComponent.validaFiltrosRequeridos() && this.personaDetalleComponent.validaFiltrosRequeridos()
            && this.personaDireccionComponent.validaFiltrosRequeridos() && this.informacionFinancieraComponent.validaFiltrosRequeridos()
            && this.personaRefComercialComponent.validaFiltrosRequeridos() && this.productos.validaFiltrosRequeridos();;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.personaJuridicaComponent.postQuery(resp);
        this.personaDetalleComponent.postQuery(resp);
        this.personaDireccionComponent.postQuery(resp);
        this.informacionFinancieraComponent.postQuery(resp);
        this.adquisicionProveedorComponent.postQuery(resp);
        this.personaRefComercialComponent.postQuery(resp);
        this.tipoPago.postQuery(resp);
        this.productos.postQuery(resp);

        if (resp.cod === 'OK' && this.informacionGeneralComponent.mostrareditar === false) {
            this.informacionGeneralComponent.mostrareditar = true;
        }
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        if (!this.estaVacio(this.personaJuridicaComponent.registro.cpaisconstitucion) && this.personaJuridicaComponent.registro.cpaisconstitucion === 'EC' && this.estaVacio(this.personaJuridicaComponent.registro.cpersonarepresentantelegal)) {
            super.mostrarMensajeError('EL REPRESENTANTE LEGAL ES REQUERIDO PARA EMPRESAS CONSTITUIDAD EN EL PAÍS');
            return;
        }

        if (this.personaDetalleComponent.registro.email !== undefined && this.personaDetalleComponent.registro.email !== null) {
            this.personaDetalleComponent.registro.email = String(this.personaDetalleComponent.registro.email).replaceAll(" ", "");
        }

        this.lmantenimiento = []; // Encerar Mantenimiento
        this.adquisicionProveedorComponent.registro.decisioncalificacionccatalogo = 9455;
        // para adicionar otros entity bean super.addMantenimientoPorAlias('alias',mantenimiento);  pude ser de otros componentes
        super.addMantenimientoPorAlias(this.personaJuridicaComponent.alias, this.personaJuridicaComponent.getMantenimiento(1));
        super.addMantenimientoPorAlias(this.personaDetalleComponent.alias, this.personaDetalleComponent.getMantenimiento(2));
        super.addMantenimientoPorAlias(this.personaDireccionComponent.alias, this.personaDireccionComponent.getMantenimiento(3));
        super.addMantenimientoPorAlias(this.adquisicionProveedorComponent.alias, this.adquisicionProveedorComponent.getMantenimiento(4));
        super.addMantenimientoPorAlias(this.informacionFinancieraComponent.alias, this.informacionFinancieraComponent.getMantenimiento(5));
        super.addMantenimientoPorAlias(this.tipoPago.alias, this.tipoPago.getMantenimiento(6));
        super.addMantenimientoPorAlias(this.productos.alias, this.productos.getMantenimiento(7));
        super.addMantenimientoPorAlias(this.personaRefComercialComponent.alias, this.personaRefComercialComponent.getMantenimiento(8));

        this.rqMantenimiento.c_pk_cpersona = this.personaDetalleComponent.registro.pk.cpersona;
        super.grabar();
    }

    public crearDtoMantenimiento() {
        // No existe para el padre
    }

    validaGrabar() {
        return this.personaJuridicaComponent.validaGrabar() && this.personaDetalleComponent.validaGrabar() &&
            this.personaDireccionComponent.validaGrabar() && this.informacionFinancieraComponent.validaGrabar();
    }

    public postCommit(resp: any) {
        this.personaJuridicaComponent.postCommitEntityBean(resp, this.getDtoMantenimiento(this.personaJuridicaComponent.alias));
        this.personaDetalleComponent.postCommitEntityBean(resp, this.getDtoMantenimiento(this.personaDetalleComponent.alias));
        this.personaDireccionComponent.postCommitEntityBean(resp, this.getDtoMantenimiento(this.personaDireccionComponent.alias));
        this.adquisicionProveedorComponent.postCommit(resp, this.getDtoMantenimiento(this.adquisicionProveedorComponent.alias));
        this.informacionFinancieraComponent.postCommitEntityBean(resp, this.getDtoMantenimiento(this.informacionFinancieraComponent.alias));
        this.personaRefComercialComponent.postCommit(resp, this.getDtoMantenimiento(this.personaRefComercialComponent.alias));
        this.tipoPago.postCommitEntityBean(resp, this.getDtoMantenimiento(this.tipoPago.alias));
        this.productos.postCommitEntityBean(resp, this.getDtoMantenimiento(this.productos.alias));

        if (this.estaVacio(this.mcampos.cpersona) && this.estaVacio(this.mcampos.npersona)) {
            this.mcampos.cpersona = this.personaDetalleComponent.registro.pk.cpersona;
            this.mcampos.npersona = this.personaDetalleComponent.registro.nombre;
        }
    }

    mostrarLovProveedores(): void {
        this.lovProveedores.isValidaProveedor = false;
        this.lovProveedores.mfiltros.tipodepersona = 'J';
        this.lovProveedores.showDialog();
    }

    fijarLovProveedores(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
            this.consultar();
        }
    }

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();
        var consSegmento: any = null;

        const mfiltroTipoIdentSri: any = { 'pk_ccatalogo': 9372, 'activo': true };
        const consTipoIdentSri = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.pk.cdetalle', null, { pk_cdetalle: 'in(\'R\', \'EX\')' }, mfiltroTipoIdentSri);
        consTipoIdentSri.cantidad = 50;
        this.addConsultaCatalogos('TIPOIDENTIFICASRI', consTipoIdentSri, this.personaDireccionComponent.ltipoidentificasri, super.llenaListaCatalogo, 'pk.cdetalle');

        const mfiltroTipoRegimenExt: any = { 'pk_ccatalogo': 9417, 'activo': true };
        const consTipoRegimenExt = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.pk.cdetalle', null, null, mfiltroTipoRegimenExt);
        consTipoRegimenExt.cantidad = 50;
        this.addConsultaCatalogos('TIPOREGIMENFISCALEXT', consTipoRegimenExt, this.personaDireccionComponent.ltiporegimenfiscalexterior, super.llenaListaCatalogo, 'pk.cdetalle');

        consSegmento = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 16 }, {}, { clegal: 'MAN' });

        consSegmento.cantidad = 50;
        this.addConsultaCatalogos('SEGMENTO', consSegmento, this.personaDetalleComponent.lsegmento, super.llenaListaCatalogo, 'pk.cdetalle');

        const consFunEst = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 17 }, {});
        consFunEst.cantidad = 50;
        this.addConsultaCatalogos('FUNEST', consFunEst, this.personaDetalleComponent.lfuncionestatal, super.llenaListaCatalogo, 'pk.cdetalle');

        const consZona = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 18 }, {});
        consZona.cantidad = 50;
        this.addConsultaCatalogos('ZONA', consZona, this.personaDetalleComponent.lzona, super.llenaListaCatalogo, 'pk.cdetalle');

        const conTipDireccion = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 9 }, null, { activo: true });
        conTipDireccion.cantidad = 100;
        this.addConsultaCatalogos('TIPDIRECCION', conTipDireccion, this.personaDireccionComponent.ltipodireccion, super.llenaListaCatalogo, 'pk.cdetalle');

        const mfiltroRegimen: any = { 'pk_ccatalogo': 9404, 'activo': true };
        const consultaRegimen = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.pk.cdetalle', null, null, mfiltroRegimen);
        consultaRegimen.cantidad = 50;
        this.addConsultaCatalogos('CONSULTAREGIMEN', consultaRegimen, this.adquisicionProveedorComponent.ltiporegimen, super.llenaListaCatalogo, 'pk.cdetalle');

        const mfiltrosTipo: any = { 'pk_ccatalogo': 9405, 'activo': true };
        const consultaCompra = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.pk.cdetalle', null, null, mfiltrosTipo);
        consultaCompra.cantidad = 20;
        this.addConsultaCatalogos('TIPOCONTRIBUYENTECOMPRA', consultaCompra, this.adquisicionProveedorComponent.ltipocontribuyente, super.llenaListaCatalogo, 'pk.cdetalle');

        const consultaBanco = super.crearConsulta('TadqParametros', 'N', 'nombre', null, null, { pk_codigo: 'CBANCO_COOP_SPI' });
        consultaBanco.cantidad = 10;
        this.addConsultaCatalogos('BANCO', consultaBanco, null, super.llenaListaCatalogo, 'pk.codigo');

        const consultaInsFin = super.crearConsulta('TcomSpiParticipantes', 'Y', 't.nombre', {}, {}, {});
        consultaInsFin.cantidad = 500;
        this.addConsultaCatalogos('INSFINAN', consultaInsFin, this.tipoPago.linstfinanciera, super.llenaListaCatalogo, 'pk');

        const consultaTipoCuenta = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 14 }, { cdetalle: `in('1' ,'2')` }, {});
        consultaTipoCuenta.cantidad = 500;
        this.addConsultaCatalogos('TIPOCUENTA', consultaTipoCuenta, this.tipoPago.ltipocuenta, super.llenaListaCatalogo, 'pk.cdetalle');

        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {
        this.mcampos.banco = resp.BANCO;
    }

}
