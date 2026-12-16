import { ProductosProveedorComponent } from './../submodulos/productos/componentes/productosProveedor.component';
import { TipoPagoProveedorComponent } from './../submodulos/tipopago/componentes/_tipoPago.component';
import { InformacionFinancieraProveedorComponent } from './../submodulos/inffinanciera/componentes/_informacionFinanciera.component';
import { AdquisicionProveedorComponent } from './../submodulos/infgeneral/componentes/_adquisicionProveedor.component';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { PersonaNaturalComponent } from '../submodulos/infgeneral/componentes/_personaNatural.component';
import { PersonaDetalleComponent } from '../submodulos/infgeneral/componentes/_personaDetalle.component';
import { InformacionGeneralComponent } from '../submodulos/infgeneral/componentes/_informacionGeneral.component';
import { PersonaDireccionComponent } from '../submodulos/direccion/componentes/_personaDireccion.component';
import { ConfirmationService } from 'primeng/api';
import { LovProveedoresComponent } from '@cima/modulos/proveedores/lov/proveedores/componentes/lov.proveedores.component';
import { PersonaRefComercialComponent } from '../submodulos/refcomercial/componentes/_personaRefComercial.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-creacion-naturales',
    templateUrl: 'proveedorNatural.html',
    standalone: true,
    imports: [SharedModule, InformacionGeneralComponent, PersonaDetalleComponent, PersonaNaturalComponent, AdquisicionProveedorComponent, PersonaDireccionComponent,
        InformacionFinancieraProveedorComponent, PersonaRefComercialComponent, TipoPagoProveedorComponent, ProductosProveedorComponent, LovProveedoresComponent
    ]
})
export class ProveedorNaturalComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(PersonaNaturalComponent, { static: true })
    personaNaturalComponent: PersonaNaturalComponent;

    @ViewChild(PersonaDetalleComponent, { static: true })
    personaDetalleComponent: PersonaDetalleComponent;

    @ViewChild(InformacionGeneralComponent, { static: false })
    informacionGeneralComponent: InformacionGeneralComponent;

    @ViewChild(PersonaDireccionComponent, { static: true })
    personaDireccionComponent: PersonaDireccionComponent;

    @ViewChild(AdquisicionProveedorComponent, { static: true })
    adquisicionProveedorComponent: AdquisicionProveedorComponent;

    @ViewChild(InformacionFinancieraProveedorComponent, { static: true })
    informacionFinancieraComponent: InformacionFinancieraProveedorComponent;

    @ViewChild(PersonaRefComercialComponent, { static: true })
    personaRefComercialComponent: PersonaRefComercialComponent;

    @ViewChild(TipoPagoProveedorComponent, { static: false })
    tipoPago: TipoPagoProveedorComponent

    @ViewChild(ProductosProveedorComponent, { static: false })
    productos: ProductosProveedorComponent

    @ViewChild(LovProveedoresComponent, { static: false })
    private lovProveedores: LovProveedoresComponent;

    public listasnegras: any = [];

    public totalActualiza: any;

    constructor(router: Router, appService: AppService, public route: ActivatedRoute, private confirmationService: ConfirmationService) {
        super(router, appService, 'ABSTRACT', 'CREAPROVEEDORES', false);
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
        const conPersonaNatural = this.personaNaturalComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaNaturalComponent.alias, conPersonaNatural);

        const conPersonaDetalle = this.personaDetalleComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaDetalleComponent.alias, conPersonaDetalle);

        const conPersonaDireccion = this.personaDireccionComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaDireccionComponent.alias, conPersonaDireccion);

        const conAdquisicionProveedor = this.adquisicionProveedorComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.adquisicionProveedorComponent.alias, conAdquisicionProveedor)

        const conInfFinanciera = this.informacionFinancieraComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.informacionFinancieraComponent.alias, conInfFinanciera);

        const conPersonaRefComercial = this.personaRefComercialComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaRefComercialComponent.alias, conPersonaRefComercial);

        const conTipoPago = this.tipoPago.crearDtoConsulta();
        this.addConsultaPorAlias(this.tipoPago.alias, conTipoPago);

        const conProductos = this.productos.crearDtoConsulta();
        this.addConsultaPorAlias(this.productos.alias, conProductos);
    }

    private fijarFiltrosConsulta() {
        this.personaNaturalComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.personaDetalleComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.personaDireccionComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.informacionFinancieraComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.personaRefComercialComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.adquisicionProveedorComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.tipoPago.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.productos.mfiltros.pk_cpersonaproveedor = this.mcampos.cpersona;

        this.personaNaturalComponent.fijarFiltrosConsulta();
        this.personaDetalleComponent.fijarFiltrosConsulta();
        this.personaDireccionComponent.fijarFiltrosConsulta();
        this.informacionFinancieraComponent.fijarFiltrosConsulta();
        this.personaRefComercialComponent.fijarFiltrosConsulta();
        this.adquisicionProveedorComponent.fijarFiltrosConsulta();
        this.tipoPago.fijarFiltrosConsulta();
        this.productos.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        return this.personaNaturalComponent.validaFiltrosConsulta() && this.personaDetalleComponent.validaFiltrosConsulta()
            && this.personaDireccionComponent.validaFiltrosConsulta() && this.informacionFinancieraComponent.validaFiltrosConsulta()
            && this.personaRefComercialComponent.validaFiltrosRequeridos() && this.tipoPago.validaFiltrosConsulta() && this.productos.validaFiltrosConsulta();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.personaNaturalComponent.postQuery(resp);
        this.personaDetalleComponent.postQuery(resp);
        this.personaDireccionComponent.postQuery(resp);
        this.informacionFinancieraComponent.postQuery(resp);
        this.personaRefComercialComponent.postQuery(resp);
        this.adquisicionProveedorComponent.postQuery(resp);
        this.tipoPago.postQuery(resp);
        this.productos.postQuery(resp);

        if (resp.cod === 'OK' && this.informacionGeneralComponent.mostrareditar === false) {
            this.informacionGeneralComponent.mostrareditar = true;
        }
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.limpiarMensajes();

        if (this.personaDetalleComponent.registro.email !== undefined && this.personaDetalleComponent.registro.email !== null) {
            this.personaDetalleComponent.registro.email = String(this.personaDetalleComponent.registro.email).replaceAll(" ", "");
        }

        if (!this.validarEmail(this.personaDetalleComponent.registro.email)) {
            return;
        }
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.adquisicionProveedorComponent.registro.decisioncalificacionccatalogo = 9455;
        // para adicionar otros entity bean super.addMantenimientoPorAlias('alias',mantenimiento);  puede ser de otros componentes
        super.addMantenimientoPorAlias(this.personaNaturalComponent.alias, this.personaNaturalComponent.getMantenimiento(1));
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

    validarEmail(email) {
        if (email != null) {
            if (email !== "") {
                const re = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
                if (!re.test(String(email).toLowerCase())) {
                    this.mostrarMensajeError("EL EMAIL NO TIENE FORMATO CORRECTO");
                    return false;
                };
            }
        }
        return (true);
    };

    public crearDtoMantenimiento() {
        // No existe para el padre
    }

    validaGrabar() {
        return this.personaNaturalComponent.validaGrabar() && this.personaDetalleComponent.validaGrabar() && this.personaDireccionComponent.validaGrabar() && this.personaRefComercialComponent.validaGrabar();
    }

    public postCommit(resp: any) {
        this.personaNaturalComponent.postCommit(resp, this.getDtoMantenimiento(this.personaNaturalComponent.alias));
        this.personaDetalleComponent.postCommit(resp, this.getDtoMantenimiento(this.personaDetalleComponent.alias));
        this.personaDireccionComponent.postCommit(resp, this.getDtoMantenimiento(this.personaDireccionComponent.alias));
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
        this.lovProveedores.mfiltrosigual.tipodepersona = 'N';
        this.lovProveedores.showDialog();
    }

    fijarLovProveedores(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;

            this.consultar();
        }
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const mfiltroTipoIdentSri: any = { 'pk_ccatalogo': 9372, 'activo': true };
        const consTipoIdentSri = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.pk.cdetalle', null, { pk_cdetalle: 'not in(\'FN\')' }, mfiltroTipoIdentSri);
        consTipoIdentSri.cantidad = 50;
        this.addConsultaCatalogos('TIPOIDENTIFICASRI', consTipoIdentSri, this.personaDireccionComponent.ltipoidentificasri, super.llenaListaCatalogo, 'pk.cdetalle');


        const mfiltroTipoRegimenExt: any = { 'pk_ccatalogo': 9417, 'activo': true };
        const consTipoRegimenExt = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.pk.cdetalle', null, null, mfiltroTipoRegimenExt);
        consTipoRegimenExt.cantidad = 50;
        this.addConsultaCatalogos('TIPOREGIMENFISCALEXT', consTipoRegimenExt, this.personaDireccionComponent.ltiporegimenfiscalexterior, super.llenaListaCatalogo, 'pk.cdetalle');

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