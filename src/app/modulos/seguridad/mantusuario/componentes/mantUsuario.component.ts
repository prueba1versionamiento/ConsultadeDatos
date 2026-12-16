import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';

import { UsuarioDetalleComponent } from './_usuarioDetalle.component';
import { UsuarioRolComponent } from './_usuarioRol.component';
import { LovPersonasComponent } from '../../../personas/lov/personas/componentes/lov.personas.component';
import { UsuarioCanalComponent } from './_usuarioCanal.component';
import { LovUsuariosComponent } from '../../lov/usuarios/componentes/lov.usuarios.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-mant-usuario',
    templateUrl: 'mantUsuario.html',
    standalone: true,
    imports: [SharedModule, UsuarioCanalComponent, UsuarioRolComponent, UsuarioDetalleComponent, LovUsuariosComponent],
})
export class MantUsuarioComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(UsuarioDetalleComponent, { static: true })
    usuarioDetalle: UsuarioDetalleComponent;

    @ViewChild(UsuarioRolComponent, { static: true })
    usuarioRol: UsuarioRolComponent;

    @ViewChild(UsuarioCanalComponent, { static: true })
    usuarioCanal: UsuarioCanalComponent;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(LovUsuariosComponent, { static: false })
    private lovUsuarios: LovUsuariosComponent;

    public permiteguardar = true;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'MANTUSUARIO', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros);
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
        const consUsuarioDetalle = this.usuarioDetalle.crearDtoConsulta();
        this.addConsultaPorAlias(this.usuarioDetalle.alias, consUsuarioDetalle);

        const consUsuarioRol = this.usuarioRol.crearDtoConsulta();
        this.addConsultaPorAlias(this.usuarioRol.alias, consUsuarioRol);

        const consUsuarioCanal = this.usuarioCanal.crearDtoConsulta();
        this.addConsultaPorAlias(this.usuarioCanal.alias, consUsuarioCanal);
    }

    private fijarFiltrosConsulta() {
        this.usuarioDetalle.fijarFiltrosConsulta();
        this.usuarioRol.fijarFiltrosConsulta();
        this.usuarioCanal.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        return this.usuarioDetalle.validaFiltrosRequeridos() && this.usuarioRol.validaFiltrosRequeridos() && this.usuarioCanal.validaFiltrosRequeridos();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.usuarioDetalle.postQuery(resp);
        // this.usuarioDetalle.registro.cpersona = this.usuarioDetalle.mfiltros.cpersona;

        this.usuarioRol.postQuery(resp);
        this.usuarioCanal.postQuery(resp);

        if (!this.validaUsuario()) {
            this.permiteguardar = false;
        } else {
            this.permiteguardar = true;
        }

        // if (!this.estaVacio(this.usuarioDetalle.registro.pk) && !this.estaVacio(this.usuarioDetalle.registro.pk.cusuario)) {
        //     this.usuarioRol.mfiltrosigual.pk_cusuario = this.usuarioDetalle.registro.pk.cusuario;
        //     this.usuarioCanal.mfiltrosigual.pk_cusuario = this.usuarioDetalle.registro.pk.cusuario;
        //     // Solo consultar el rol cuando tiene CUSUARIO
        //     this.usuarioRol.consultar();
        //     this.usuarioCanal.consultar();
        // } else {
        //     this.usuarioRol.lregistros = [];
        // }
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        if (!this.validaUsuario()) {
            return;
        }
        this.lmantenimiento = []; // Encerar Mantenimiento

        super.addMantenimientoPorAlias(this.usuarioDetalle.alias, this.usuarioDetalle.getMantenimiento(1));
        super.addMantenimientoPorAlias(this.usuarioRol.alias, this.usuarioRol.getMantenimiento(2));
        super.addMantenimientoPorAlias(this.usuarioCanal.alias, this.usuarioCanal.getMantenimiento(3));

        // para adicionar otros entity bean super.addMantenimientoPorAlias('alias',mantenimiento);  pude ser de otros componentes
        super.grabar();
    }

    validaGrabar() {
        return this.usuarioDetalle.validaGrabar() && this.usuarioRol.validaGrabar() && this.usuarioCanal.validaGrabar();
    }

    public crearDtoMantenimiento() {
        // No existe para el padre
    }

    public postCommit(resp: any) {
        this.usuarioDetalle.postCommitEntityBean(resp, this.getDtoMantenimiento(this.usuarioDetalle.alias));
        this.usuarioRol.postCommitEntityBean(resp, this.getDtoMantenimiento(this.usuarioDetalle.alias));
        this.usuarioCanal.postCommitEntityBean(resp, this.getDtoMantenimiento(this.usuarioCanal.alias));
    }

    /**Muestra lov de personas */
    mostrarLovPersona(): void {
        this.lovPersonas.showDialog();
    }

    /**Muestra lov de usuario */
    mostrarLovUsuarioa(): void {
        this.lovUsuarios.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonaSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;

            this.lovUsuarios.mfiltrosigual["pd.cpersona"] = reg.registro.cpersona;
            this.lovUsuarios.consultar();
            this.lovUsuarios.showDialog();
        }
    }

    fijarLovUsuario(reg: any): void {
        if (reg.registro !== undefined) {
            this.usuarioDetalle.mfiltrosigual.cpersona = reg.registro.mdatos.cpersona;
            this.usuarioDetalle.mfiltrosigual.pk_cusuario = reg.registro.mdatos.cusuario;

            this.usuarioRol.mfiltrosigual.pk_cusuario = reg.registro.mdatos.cusuario;
            this.usuarioCanal.mfiltrosigual.pk_cusuario = reg.registro.mdatos.cusuario;

            this.mcampos.cpersona = reg.registro.mdatos.cpersona;
            this.mcampos.npersona = reg.registro.mdatos.npersona;

            this.consultar();
        }
    }

    private validaUsuario() {
        if (this.estaVacio(this.usuarioDetalle.registro.pk.cusuario)) {
            this.mostrarMensajeError('LA PERSONA NO TIENE ASOCIADO UN USUARIO');
            return false;
        }
        return true;
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const mfiltros: any = {};
        mfiltros.activo = 1;
        const consRoles = super.crearConsulta('TsegRol', 'Y', 't.nombre', mfiltros, {});
        consRoles.addSubquery('TgenCanales', 'nombre', 'ncanal', 'i.pk=t.ccanal');
        consRoles.cantidad = 1000;
        this.addConsultaCatalogos('ROLES', consRoles, this.usuarioRol.lperfiles, this.llenarPerfiles, 'pk.crol', this.componentehijo, true);

        const consultaIdioma = super.crearConsulta('TgenIdioma', 'Y', 't.nombre', {}, {});
        consultaIdioma.cantidad = 50;
        this.addConsultaCatalogos('IDOMA', consultaIdioma, this.usuarioDetalle.lidiomas, super.llenaListaCatalogo);

        const consultaCanal = super.crearConsulta('TgenCanales', 'Y', 't.nombre', {}, {});
        consultaCanal.cantidad = 50;
        this.addConsultaCatalogos('CANALES', consultaCanal, this.usuarioDetalle.lcanales, super.llenaListaCatalogo);

        const consultaArea = super.crearConsulta('TgenArea', 'Y', 't.nombre', {}, {}, { "activo": 1 });
        consultaArea.cantidad = 1000;
        this.addConsultaCatalogos('AREA', consultaArea, this.usuarioDetalle.lareas, super.llenaListaCatalogo, 'pk.carea');

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 200;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.usuarioDetalle.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

        const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
        consultaAgencia.cantidad = 2000;
        this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.usuarioDetalle.lagencias, super.llenaListaCatalogo);

        const mfiltrosEstado: any = { 'pk_ccatalogo': 1 };
        const consultaEstado = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', mfiltrosEstado, {});
        consultaEstado.cantidad = 50;
        this.addConsultaCatalogos('ESTADOUSU', consultaEstado, this.usuarioDetalle.lestado, super.llenaListaCatalogo, 'pk.cdetalle');

        const mfiltrosTiposEstado: any = { 'pk_ccatalogo': 81 };
        const consultaTiposEstado = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', mfiltrosTiposEstado, {});
        consultaTiposEstado.cantidad = 50;
        this.addConsultaCatalogos('ESTADOTIPOUSU', consultaTiposEstado, this.usuarioDetalle.ltipos, super.llenaListaCatalogo, 'pk.cdetalle');

        const consultaCargos = super.crearConsulta('TgenCargo', 'Y', 't.nombre', {}, {});
        consultaCargos.cantidad = 500;
        this.addConsultaCatalogos('CARGO', consultaCargos, this.usuarioDetalle.lcargos, this.llenaListaCatalogo, 'pk.ccargo');

        const mfiltrop = {};
        mfiltrop['pk.codigo'] = 'MOSTRAR_CARGO_EN_CREAR_USUARIO';
        const consultaParam = super.crearConsulta('TgenParametros', 'N', 't.pk', mfiltrop, null);
        this.addConsultaCatalogos('MOSTRARCARGOS', consultaParam, null, null);

        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {
        this.usuarioDetalle.lagenciastotal = resp.AGENCIA;
        this.usuarioDetalle.lcargostotal = resp.CARGO;
        this.usuarioDetalle.validarCargoUsuario(resp.MOSTRARCARGOS);
        this.usuarioCanal.lcanales = this.usuarioDetalle.lcanales;
    }

    public llenarPerfiles(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
        for (const i in pListaResp) {
            if (pListaResp.hasOwnProperty(i)) {
                const item = pListaResp[i];
                item.nombre = item.ccanal + '-' + item.nombre;
            }
        }

        super.llenaListaCatalogo(pLista, pListaResp, campopk, agregaRegistroVacio, componentehijo);
        componentehijo.usuarioRol.lperfilesall = pListaResp;
    }
}
