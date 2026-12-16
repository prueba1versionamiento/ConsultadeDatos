import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';

import { UsuarioDetalleComponent } from './_usuarioDetalle.component';
import { UsuarioRolComponent } from './_usuarioRol.component';
import { LovPersonasComponent } from '../../../personas/lov/personas/componentes/lov.personas.component';
import { UsuarioCanalComponent } from './_usuarioCanal.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-ingreso-usuario',
    templateUrl: 'ingresoUsuario.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent, UsuarioCanalComponent, UsuarioRolComponent, UsuarioDetalleComponent],
})
export class IngresoUsuarioComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(UsuarioDetalleComponent, { static: true })
    usuarioDetalle: UsuarioDetalleComponent;

    @ViewChild(UsuarioRolComponent, { static: true })
    usuarioRol: UsuarioRolComponent;

    @ViewChild(UsuarioCanalComponent, { static: true })
    usuarioCanal: UsuarioCanalComponent;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;


    private catalogoAccion = '';
    public ctranusumultiples = 58;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'INGRESOUSUARIO', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros);
        //this.formvalidado = false;
        this.consultarCatalogos();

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
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta() {
        this.fijarFiltrosConsulta();
        // Consulta datos.
        const consultaUsuarioDetalle = this.usuarioDetalle.crearDtoConsulta();
        this.addConsultaPorAlias(this.usuarioDetalle.alias, consultaUsuarioDetalle);

        //Se realiza validacion si esta activado este proceso para que no de error con las tthuEmpleado
        if (this.usuarioDetalle.mostrarCargosUsuario) {
            const mfiltrosigual = { pk_ccompania: this.appService.dtoServicios.mradicacion.ccompania, pk_cpersona: this.mcampos.cpersona };
            const consultaPersona = super.crearConsulta("TperNatural", 'N', '', null, null, mfiltrosigual);
            consultaPersona.addSubquery('TthuEmpleadoCargo', 'carea', 'carea', 'i.pk.cpersona = t.pk.cpersona and i.activo = true');
            consultaPersona.addSubquery('TthuEmpleadoCargo', 'ccargo', 'ccargo', 'i.pk.cpersona = t.pk.cpersona and i.activo = true');
            this.addConsultaPorAlias("PERSONANATURAL", consultaPersona);
        }
    }

    private fijarFiltrosConsulta() {
        this.usuarioDetalle.fijarFiltrosConsulta();
        this.usuarioRol.fijarFiltrosConsulta();
        this.usuarioCanal.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        if (this.tran === this.ctranusumultiples) {
            return true;
        }
        return this.usuarioDetalle.validaFiltrosRequeridos() && this.usuarioRol.validaFiltrosRequeridos() && this.usuarioCanal.validaFiltrosRequeridos();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.usuarioDetalle.postQuery(resp);
        this.usuarioDetalle.registro.cpersona = this.usuarioDetalle.mfiltrosigual.cpersona;

        if (!this.estaVacio(this.usuarioDetalle.registro.pk.cusuario)) {
            this.usuarioDetalle.desabilita = true;
            this.usuarioRol.desabilita = true;
            this.usuarioCanal.desabilita = true;
        } else {
            this.habilitarIngreso();
        }

        if (!this.estaVacio(this.usuarioDetalle.registro.pk) && !this.estaVacio(this.usuarioDetalle.registro.pk.cusuario)) {
            this.usuarioRol.mfiltrosigual.pk_cusuario = this.usuarioDetalle.registro.pk.cusuario;
            this.usuarioCanal.mfiltrosigual.pk_cusuario = this.usuarioDetalle.registro.pk.cusuario;
            // Solo consultar el rol cuando tiene CUSUARIO
            this.usuarioRol.consultar();
            this.usuarioCanal.consultar();
        } else {
            this.usuarioRol.lregistros = [];
            this.usuarioCanal.lregistros = [];
        }
        if (this.tran === this.ctranusumultiples) {
            if (!this.estaVacio(resp.CREARUSUARIOSMULTIPLES)) {
                this.lovPersonas.mfiltrosesp.pk_cpersona = 'in(' + resp.CREARUSUARIOSMULTIPLES.texto + ')';
            }

        }

    }

    habilitarIngreso() {
        this.usuarioDetalle.desabilita = false;
        this.usuarioRol.desabilita = false;
        this.usuarioCanal.desabilita = false;
    }

    desHabilitarIngreso() {
        this.usuarioDetalle.desabilita = true;
        this.usuarioRol.desabilita = true;
        this.usuarioCanal.desabilita = true;
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento

        super.addMantenimientoPorAlias(this.usuarioDetalle.alias, this.usuarioDetalle.getMantenimiento(1));
        super.addMantenimientoPorAlias(this.usuarioRol.alias, this.usuarioRol.getMantenimiento(2));
        super.addMantenimientoPorAlias(this.usuarioCanal.alias, this.usuarioCanal.getMantenimiento(3));

        // para adicionar otros entity bean super.addMantenimientoPorAlias('alias',mantenimiento);  pude ser de otros componentes
        super.grabar();
    }

    validaGrabar() {
        if (this.tran === this.ctranusumultiples) {
            if (this.estaVacio(this.mcampos.cpersona)) {
                this.mostrarMensajeError('PERSONA REQUERIDA');
                return false;
            }
            return this.usuarioDetalle.validaGrabar() && this.usuarioRol.validaGrabar() && this.usuarioCanal.validaGrabar();
        }

        if (this.estaVacio(this.usuarioDetalle.registro.cpersona)) {
            this.mostrarMensajeError('PERSONA REQUERIDA');
            return false;
        }
        return this.usuarioDetalle.validaGrabar() && this.usuarioRol.validaGrabar() && this.usuarioCanal.validaGrabar();




    }

    public crearDtoMantenimiento() {
        // No existe para el padre
    }

    public postCommit(resp: any) {
        this.usuarioDetalle.postCommitEntityBean(resp, this.getDtoMantenimiento(this.usuarioDetalle.alias));
        this.usuarioRol.postCommitEntityBean(resp, this.getDtoMantenimiento(this.usuarioRol.alias));
        this.usuarioCanal.postCommitEntityBean(resp, this.getDtoMantenimiento(this.usuarioCanal.alias));

        if (this.grabo) {
            this.usuarioDetalle.desabilita = true;
            this.usuarioRol.desabilita = true;
            this.usuarioCanal.desabilita = true;
        }
    }


    /**Muestra lov de personas */
    mostrarLovPersona(): void {
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonaSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
            this.usuarioDetalle.mfiltrosigual.cpersona = reg.registro.cpersona;
            this.usuarioRol.mfiltrosigual.pk_cusuario = '';
            this.usuarioCanal.mfiltrosigual.pk_cusuario = '';
            if (this.tran == this.ctranusumultiples) {
                this.usuarioDetalle.mcampos.cpersona = reg.registro.cpersona;
            }

            this.verificaCantidadUsuarios();
        }
    }

    verificaCantidadUsuarios(): any {
        this.catalogoAccion = 'verificaCantidadUsuarios';

        this.encerarConsultaCatalogos();

        const mfiltros = { cpersona: this.mcampos.cpersona };
        const consUsuDetalle = super.crearConsulta('TsegUsuarioDetalle', 'Y', '', mfiltros, null);
        consUsuDetalle.cantidad = 1000;
        this.addConsultaCatalogos('USUARIODETALLE', consUsuDetalle, null, null);


        this.ejecutarConsultaCatalogos();
    }

    consultarCatalogos(): any {
        this.catalogoAccion = '';
        this.encerarConsultaCatalogos();

        const consRoles = super.crearConsulta('TsegRol', 'Y', 't.nombre', {}, {});
        consRoles.addSubquery('TgenCanales', 'nombre', 'ncanal', 'i.pk=t.ccanal');
        consRoles.cantidad = 1000;
        this.addConsultaCatalogos('ROLES', consRoles, this.usuarioRol.lperfiles, this.llenarPerfiles, 'pk.crol', this.componentehijo, true);

        const consCanal = super.crearConsulta('TgenCanales', 'Y', 't.nombre', {}, {});
        consCanal.cantidad = 30;
        this.addConsultaCatalogos('CANAL', consCanal, this.usuarioCanal.lcanales, super.llenaListaCatalogo);

        this.ejecutarConsultaCatalogos();

        if (this.tran === this.ctranusumultiples) {
            const mfiltrousuariosmultiples = { 't.pk.codigo =': "'USUARIOSMULTIPLES'" };
            const consultausuariosmultiples = super.crearConsulta('TgenParametros', 'N', 't.pk', null, mfiltrousuariosmultiples);
            this.addConsultaPorAlias('CREARUSUARIOSMULTIPLES', consultausuariosmultiples);
            super.consultar();
        }
    }

    public llenarPerfiles(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
        super.llenaListaCatalogo(pLista, pListaResp, campopk, agregaRegistroVacio, componentehijo);
        componentehijo.usuarioRol.lperfilesall = pListaResp;
    }

    postQueryCatalogos(resp) {

        if (this.tran === this.ctranusumultiples) {
            if (this.catalogoAccion === 'verificaCantidadUsuarios') {
                this.usuarioDetalle.crearNuevo();
                this.usuarioDetalle.lregistros = [];
                this.usuarioRol.lregistros = [];
                this.usuarioCanal.lregistros = [];

                if (this.mcampos.cpersona >= 0) {
                    this.habilitarIngreso();
                }
            }

        } else {
            if (this.catalogoAccion === 'verificaCantidadUsuarios') {
                this.usuarioDetalle.crearNuevo();
                this.usuarioDetalle.lregistros = [];
                this.usuarioRol.lregistros = [];
                this.usuarioCanal.lregistros = [];

                if (this.estaVacio(resp.USUARIODETALLE) || resp.USUARIODETALLE.length <= 0) {
                    this.consultar();
                } else {
                    if (this.mcampos.cpersona == 0) {
                        this.habilitarIngreso();
                    } else {
                        if (resp.USUARIODETALLE.length == 1) {
                            this.mostrarMensajeWarn('LA PERSONA YA TIENE UN USUARIO CREADO');
                        } else {
                            this.mostrarMensajeWarn('LA PERSONA TIENE MÁS DE UN USUARIO CREADO');
                        }

                        this.desHabilitarIngreso();
                    }
                }
            }

        }

    }
}
