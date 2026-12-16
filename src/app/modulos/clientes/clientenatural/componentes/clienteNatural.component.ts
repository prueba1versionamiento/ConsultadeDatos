import { PersonaClienteComponent } from '../submodulos/infgeneral/componentes/_personaCliente.component';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { PersonaNaturalComponent } from '../submodulos/infgeneral/componentes/_personaNatural.component';
import { PersonaDetalleComponent } from '../submodulos/infgeneral/componentes/_personaDetalle.component';
import { InformacionGeneralComponent } from '../submodulos/infgeneral/componentes/_informacionGeneral.component';
import { ConfirmationService } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-cliente-natural',
    templateUrl: 'clienteNatural.html',
    standalone: true,
    imports: [SharedModule, InformacionGeneralComponent, PersonaDetalleComponent, PersonaNaturalComponent, PersonaClienteComponent]
})
export class ClienteNaturalComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(PersonaNaturalComponent, { static: true })
    personaNatural: PersonaNaturalComponent;

    @ViewChild(PersonaDetalleComponent, { static: true })
    personaDetalle: PersonaDetalleComponent;

    @ViewChild(InformacionGeneralComponent, { static: false })
    infGeneral: InformacionGeneralComponent;

    @ViewChild(PersonaClienteComponent, { static: true })
    personaCliente: PersonaClienteComponent;

    constructor(router: Router, appService: AppService, public route: ActivatedRoute, private confirmationService: ConfirmationService) {
        super(router, appService, 'ABSTRACT', 'CREACLIENTE', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        this.mod = 15;
        this.tran = 5;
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
        const conPersonaNatural = this.personaNatural.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaNatural.alias, conPersonaNatural);

        const conPersonaDetalle = this.personaDetalle.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaDetalle.alias, conPersonaDetalle);

        const conPersonaDireccion = this.infGeneral.personaDireccion.crearDtoConsulta();
        this.addConsultaPorAlias(this.infGeneral.personaDireccion.alias, conPersonaDireccion);

        const conAdquisicionProveedor = this.personaCliente.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaCliente.alias, conAdquisicionProveedor)
    }

    private fijarFiltrosConsulta() {
        this.personaNatural.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.personaDetalle.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.infGeneral.personaDireccion.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.personaCliente.mfiltros.pk_cpersona = this.mcampos.cpersona;

        this.personaNatural.fijarFiltrosConsulta();
        this.personaDetalle.fijarFiltrosConsulta();
        this.infGeneral.personaDireccion.fijarFiltrosConsulta();
        this.personaCliente.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        return this.personaNatural.validaFiltrosConsulta() && this.personaDetalle.validaFiltrosConsulta()
            && this.infGeneral.personaDireccion.validaFiltrosConsulta();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.personaNatural.postQuery(resp);
        this.personaDetalle.postQuery(resp);
        this.infGeneral.personaDireccion.postQuery(resp);
        this.personaCliente.postQuery(resp);

        if (resp.cod === 'OK' && this.infGeneral.mostrareditar === false) {
            this.infGeneral.mostrareditar = true;
        }
    }

    grabar(): void {
        this.limpiarMensajes();

        this.rqMantenimiento.CODMODULOORIGEN = this.mod;
        this.rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
        this.rqMantenimiento.cmodulo = 15;
        this.rqMantenimiento.ctransaccion = 5;

        if (this.personaDetalle.registro.email !== undefined && this.personaDetalle.registro.email !== null) {
            this.personaDetalle.registro.email = String(this.personaDetalle.registro.email).replaceAll(" ", "");
        }

        if (!this.validarEmail(this.personaDetalle.registro.email)) {
            return;
        }
        this.lmantenimiento = []; // Encerar Mantenimiento
        // para adicionar otros entity bean super.addMantenimientoPorAlias('alias',mantenimiento);  puede ser de otros componentes
        super.addMantenimientoPorAlias(this.personaNatural.alias, this.personaNatural.getMantenimiento(1));
        super.addMantenimientoPorAlias(this.personaDetalle.alias, this.personaDetalle.getMantenimiento(2));
        super.addMantenimientoPorAlias(this.infGeneral.personaDireccion.alias, this.infGeneral.personaDireccion.getMantenimiento(3));
        super.addMantenimientoPorAlias(this.personaCliente.alias, this.personaCliente.getMantenimiento(4));

        this.rqMantenimiento.c_pk_cpersona = this.personaDetalle.registro.pk.cpersona;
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
        return this.personaNatural.validaGrabar() && this.personaDetalle.validaGrabar() && this.infGeneral.personaDireccion.validaGrabar();
    }

    public postCommit(resp: any) {
        this.personaNatural.postCommit(resp, this.getDtoMantenimiento(this.personaNatural.alias));
        this.personaDetalle.postCommit(resp, this.getDtoMantenimiento(this.personaDetalle.alias));
        this.infGeneral.personaDireccion.postCommit(resp, this.getDtoMantenimiento(this.infGeneral.personaDireccion.alias));
        this.personaCliente.postCommit(resp, this.getDtoMantenimiento(this.personaCliente.alias));

        if (this.estaVacio(this.mcampos.cpersona) && this.estaVacio(this.mcampos.npersona)) {
            this.mcampos.cpersona = this.personaDetalle.registro.pk.cpersona;
            this.mcampos.npersona = this.personaDetalle.registro.nombre;
        }
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const mfiltroTipoIdentSri: any = { 'pk_ccatalogo': 9372, 'activo': true };
        const consTipoIdentSri = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.pk.cdetalle', null, { pk_cdetalle: 'not in(\'FN\')' }, mfiltroTipoIdentSri);
        consTipoIdentSri.cantidad = 50;
        this.addConsultaCatalogos('TIPOIDENTIFICASRI', consTipoIdentSri, this.infGeneral.personaDireccion.ltipoidentificasri, super.llenaListaCatalogo, 'pk.cdetalle');

        const mfiltroTipoRegimenExt: any = { 'pk_ccatalogo': 9417, 'activo': true };
        const consTipoRegimenExt = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.pk.cdetalle', null, null, mfiltroTipoRegimenExt);
        consTipoRegimenExt.cantidad = 50;
        this.addConsultaCatalogos('TIPOREGIMENFISCALEXT', consTipoRegimenExt, this.infGeneral.personaDireccion.ltiporegimenfiscalexterior, super.llenaListaCatalogo, 'pk.cdetalle');

        const consultaBanco = super.crearConsulta('TadqParametros', 'N', 'nombre', null, null, { pk_codigo: 'CBANCO_COOP_SPI' });
        consultaBanco.cantidad = 10;
        this.addConsultaCatalogos('BANCO', consultaBanco, null, super.llenaListaCatalogo, 'pk.codigo');

        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {
        this.mcampos.banco = resp.BANCO;
    }
}