import { PersonaClienteComponent } from './_personaCliente.component';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { PersonaJuridicaComponent } from './_personaJuridica.component';
import { PersonaDetalleComponent } from './_personaDetalle.component';
import { InformacionGeneralComponent } from './_informacionGeneral.component';
import { ConfirmationService } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-cliente-juridico',
    templateUrl: 'clienteJuridico.html',
    standalone: true,
    imports: [SharedModule, PersonaJuridicaComponent, PersonaDetalleComponent, InformacionGeneralComponent, PersonaClienteComponent],
})
export class ClienteJuridicoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(PersonaJuridicaComponent, { static: true })
    personaJuridica: PersonaJuridicaComponent;

    @ViewChild(PersonaDetalleComponent, { static: true })
    personaDetalle: PersonaDetalleComponent;

    @ViewChild(InformacionGeneralComponent, { static: true })
    infGeneral: InformacionGeneralComponent;

    @ViewChild(PersonaClienteComponent, { static: true })
    personaCliente: PersonaClienteComponent;

    constructor(router: Router, appService: AppService, public route: ActivatedRoute, private confirmationService: ConfirmationService) {
        super(router, appService, 'ABSTRACT', 'CREANATURALES', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        this.mod = 15;
        this.tran = 6;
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
        const conPersonaJuridica = this.personaJuridica.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaJuridica.alias, conPersonaJuridica);

        const conPersonaDetalle = this.personaDetalle.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaDetalle.alias, conPersonaDetalle);

        const conPersonaDireccion = this.infGeneral.personaDireccion.crearDtoConsulta();
        this.addConsultaPorAlias(this.infGeneral.personaDireccion.alias, conPersonaDireccion);

        const conAdquisicionProveedor = this.personaCliente.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaCliente.alias, conAdquisicionProveedor)
    }

    private fijarFiltrosConsulta() {
        this.personaJuridica.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.personaDetalle.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.infGeneral.personaDireccion.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.personaCliente.mfiltros.pk_cpersona = this.mcampos.cpersona;

        this.personaJuridica.fijarFiltrosConsulta();
        this.personaDetalle.fijarFiltrosConsulta();
        this.infGeneral.personaDireccion.fijarFiltrosConsulta();
        this.personaCliente.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        return this.personaJuridica.validaFiltrosRequeridos() && this.personaDetalle.validaFiltrosRequeridos()
            && this.infGeneral.personaDireccion.validaFiltrosRequeridos();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.personaJuridica.postQuery(resp);
        this.personaDetalle.postQuery(resp);
        this.infGeneral.personaDireccion.postQuery(resp);
        this.personaCliente.postQuery(resp);

        if (resp.cod === 'OK' && this.infGeneral.mostrareditar === false) {
            this.infGeneral.mostrareditar = true;
        }
    }

    grabar(): void {
        // if (!this.estaVacio(this.personaJuridica.registro.cpaisconstitucion) && this.personaJuridica.registro.cpaisconstitucion === 'EC' && this.estaVacio(this.personaJuridica.registro.cpersonarepresentantelegal)) {
        //     super.mostrarMensajeError('EL REPRESENTANTE LEGAL ES REQUERIDO PARA EMPRESAS CONSTITUIDAD EN EL PAÍS');
        //     return;
        // }

        this.rqMantenimiento.CODMODULOORIGEN = this.mod;
        this.rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
        this.rqMantenimiento.cmodulo = 15;
        this.rqMantenimiento.ctransaccion = 6;

        if (this.personaDetalle.registro.email !== undefined && this.personaDetalle.registro.email !== null) {
            this.personaDetalle.registro.email = String(this.personaDetalle.registro.email).replaceAll(" ", "");
        }

        this.lmantenimiento = []; // Encerar Mantenimiento
        // para adicionar otros entity bean super.addMantenimientoPorAlias('alias',mantenimiento);  pude ser de otros componentes
        super.addMantenimientoPorAlias(this.personaJuridica.alias, this.personaJuridica.getMantenimiento(1));
        super.addMantenimientoPorAlias(this.personaDetalle.alias, this.personaDetalle.getMantenimiento(2));
        super.addMantenimientoPorAlias(this.infGeneral.personaDireccion.alias, this.infGeneral.personaDireccion.getMantenimiento(3));
        super.addMantenimientoPorAlias(this.personaCliente.alias, this.personaCliente.getMantenimiento(4));

        this.rqMantenimiento.c_pk_cpersona = this.personaDetalle.registro.pk.cpersona;
        super.grabar();
    }

    public crearDtoMantenimiento() {
        // No existe para el padre
    }

    validaGrabar() {
        return this.personaJuridica.validaGrabar() && this.personaDetalle.validaGrabar() &&
            this.infGeneral.personaDireccion.validaGrabar();
    }

    public postCommit(resp: any) {
        this.personaJuridica.postCommitEntityBean(resp, this.getDtoMantenimiento(this.personaJuridica.alias));
        this.personaDetalle.postCommitEntityBean(resp, this.getDtoMantenimiento(this.personaDetalle.alias));
        this.infGeneral.personaDireccion.postCommitEntityBean(resp, this.getDtoMantenimiento(this.infGeneral.personaDireccion.alias));
        this.personaCliente.postCommit(resp, this.getDtoMantenimiento(this.personaCliente.alias));

        if (this.estaVacio(this.mcampos.cpersona) && this.estaVacio(this.mcampos.npersona)) {
            this.mcampos.cpersona = this.personaDetalle.registro.pk.cpersona;
            this.mcampos.npersona = this.personaDetalle.registro.nombre;
        }
    }

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();
        var consSegmento: any = null;

        const mfiltroTipoIdentSri: any = { 'pk_ccatalogo': 9372, 'activo': true };
        const consTipoIdentSri = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.pk.cdetalle', null, { pk_cdetalle: 'in(\'R\', \'EX\')' }, mfiltroTipoIdentSri);
        consTipoIdentSri.cantidad = 50;
        this.addConsultaCatalogos('TIPOIDENTIFICASRI', consTipoIdentSri, this.infGeneral.personaDireccion.ltipoidentificasri, super.llenaListaCatalogo, 'pk.cdetalle');

        const mfiltroTipoRegimenExt: any = { 'pk_ccatalogo': 9417, 'activo': true };
        const consTipoRegimenExt = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.pk.cdetalle', null, null, mfiltroTipoRegimenExt);
        consTipoRegimenExt.cantidad = 50;
        this.addConsultaCatalogos('TIPOREGIMENFISCALEXT', consTipoRegimenExt, this.infGeneral.personaDireccion.ltiporegimenfiscalexterior, super.llenaListaCatalogo, 'pk.cdetalle');

        consSegmento = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 16 }, {}, { clegal: 'MAN' });

        consSegmento.cantidad = 50;
        this.addConsultaCatalogos('SEGMENTO', consSegmento, this.personaDetalle.lsegmento, super.llenaListaCatalogo, 'pk.cdetalle');

        const consFunEst = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 17 }, {});
        consFunEst.cantidad = 50;
        this.addConsultaCatalogos('FUNEST', consFunEst, this.personaDetalle.lfuncionestatal, super.llenaListaCatalogo, 'pk.cdetalle');

        const consZona = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 18 }, {});
        consZona.cantidad = 50;
        this.addConsultaCatalogos('ZONA', consZona, this.personaDetalle.lzona, super.llenaListaCatalogo, 'pk.cdetalle');

        const conTipDireccion = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 9 }, null, { activo: true });
        conTipDireccion.cantidad = 100;
        this.addConsultaCatalogos('TIPDIRECCION', conTipDireccion, this.infGeneral.personaDireccion.ltipodireccion, super.llenaListaCatalogo, 'pk.cdetalle');

        const consultaBanco = super.crearConsulta('TadqParametros', 'N', 'nombre', null, null, { pk_codigo: 'CBANCO_COOP_SPI' });
        consultaBanco.cantidad = 10;
        this.addConsultaCatalogos('BANCO', consultaBanco, null, super.llenaListaCatalogo, 'pk.codigo');

        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {
        this.mcampos.banco = resp.BANCO;
    }

}
