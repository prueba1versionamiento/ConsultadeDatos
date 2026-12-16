import { Component, OnInit, AfterViewInit, ViewChild, Output, EventEmitter, Input } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../../personas/lov/personas/componentes/lov.personas.component';
import { CatalogoDetalleComponent } from '../../../generales/catalogos/componentes/_catalogoDetalle.component';

import { PersonaJuridicaComponent } from '../../creacionjuridicas/componentes/_personaJuridica.component';
import { PersonaDetalleComponent } from '../../creacionjuridicas/componentes/_personaDetalle.component';
import { InformacionGeneralComponent } from '../../creacionjuridicas/componentes/_informacionGeneral.component';
import { PersonaDireccionComponent } from '../../creacionnaturales/submodulos/direccion/componentes/_personaDireccion.component';
import { PersonaRefComercialComponent } from '../../creacionnaturales/submodulos/refcomercial/componentes/_personaRefComercial.component';
import { ConfirmationService } from 'primeng/api';
import { PersonaEstadoFinancieroComponent } from '../../creacionjuridicas/submodulo/estadoFinanciero/componentes/_personaEstadoFinanciero.component';
import { TotalFinancieraI } from '../../creacionjuridicas/interfaces/estado-financiero.interface';


@Component({
    selector: 'app-verificar-informacion-juridicas',
    templateUrl: 'verificarInformacionJuridicas.html',
    standalone: false
})
export class VerificarInformacionJuridicasComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    totalActivoPasivoPatrimonioBD: TotalFinancieraI = {
        anio: 0,
        total_activo: 0,
        total_pasivo: 0,
        total_patrimonio: 0
    };

    codigoEstadoResultado: number = 308;
    codigoIndicadores: number = 309;

    @ViewChild(PersonaJuridicaComponent, { static: true })
    personaJuridicaComponent: PersonaJuridicaComponent;

    @ViewChild(PersonaDetalleComponent, { static: true })
    personaDetalleComponent: PersonaDetalleComponent;

    @ViewChild(InformacionGeneralComponent, { static: true })
    informacionGeneralComponent: InformacionGeneralComponent;

    @ViewChild(PersonaDireccionComponent, { static: true })
    personaDireccionComponent: PersonaDireccionComponent;

    @ViewChild(PersonaRefComercialComponent, { static: true })
    personaRefComercialComponent: PersonaRefComercialComponent;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(PersonaEstadoFinancieroComponent, { static: false })
    personaEstadoFinancieroComp: PersonaEstadoFinancieroComponent;

    private catalogoDetalle: CatalogoDetalleComponent;

    public listasnegras: any = [];

    public lcatalogo: any = [];
    public ban: boolean = true;
    public banmensaje: boolean = false;

    actualizarInfoFinanciera: boolean = false;

    scrollPanelHeight: string = '45vh';

    linfovalidado: { cpersona: number, cnivel: number, idtramite: number, ctipotarea: number, verificado: boolean }[] = Array(4).fill(null).map(() => ({
        cpersona: null,
        cnivel: null,
        idtramite: null,
        ctipotarea: null,
        verificado: null
    }));

    habilitarEdi: boolean = false;
    soloVisualizar: boolean = false;
    @Input() diccionariotitulos: {};
    @Output() esValidoEmit = new EventEmitter<{ validado: boolean | null, lregistros: any[] }>(null);

    @Output() tabselect = new EventEmitter();

    constructor(router: Router, appService: AppService, public route: ActivatedRoute, private confirmationService: ConfirmationService) {
        super(router, appService, 'ABSTRACT', 'CREANATURALES', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros, this.route);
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
        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeError('PERSONA REQUERIDA');
            return;
        }
        this.crearDtoConsulta();
        super.consultar();
    }

    consultarBalanceEstado() {
        // this.fijarFiltrosConsulta();
        // this.crearDtoCatalogoBalance();
        // super.consultar();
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

        const conPersonaRefComercial = this.personaRefComercialComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaRefComercialComponent.alias, conPersonaRefComercial);

        this.personaEstadoFinancieroComp.fijarFiltrosConsulta();
        const conPersonaEstadoFinanciero = this.personaEstadoFinancieroComp.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaEstadoFinancieroComp.alias, conPersonaEstadoFinanciero);

    }

    private fijarFiltrosConsulta() {
        this.personaJuridicaComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.personaDetalleComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.personaDireccionComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.personaRefComercialComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;

        this.personaEstadoFinancieroComp.mfiltros.pk_cpersona = this.mcampos.cpersona;

        this.personaJuridicaComponent.fijarFiltrosConsulta();
        this.personaDetalleComponent.fijarFiltrosConsulta();
        this.personaDireccionComponent.fijarFiltrosConsulta();
        this.personaRefComercialComponent.fijarFiltrosConsulta();

    }

    validaFiltrosConsulta(): boolean {
        return this.personaJuridicaComponent.validaFiltrosRequeridos() && this.personaDetalleComponent.validaFiltrosRequeridos()
            && this.personaDireccionComponent.validaFiltrosRequeridos() && this.personaRefComercialComponent.validaFiltrosRequeridos()
            && this.personaEstadoFinancieroComp.validaFiltrosRequeridos();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.personaJuridicaComponent.postQuery(resp);
        this.personaDetalleComponent.postQuery(resp);
        this.personaDireccionComponent.postQuery(resp);
        this.personaRefComercialComponent.postQuery(resp);
        this.personaEstadoFinancieroComp.postQuery(resp);

        if (resp.cod === 'OK') {
            this.informacionGeneralComponent.mostrareditar = false;
            this.habilitarEdi = true;
        }
    }

    // Fin CONSULTA *********************
    validaGrabar() {
        return this.personaJuridicaComponent.validaGrabar() && this.personaDetalleComponent.validaGrabar() &&
            this.personaDireccionComponent.validaGrabar() &&
            this.personaRefComercialComponent.validaGrabar();
    }
    // Inicia MANTENIMIENTO *********************

    grabaCreacion(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        if (!this.personaDireccionComponent.validarDireccionPrincipal()) {
            return;
        }

        if (!this.personaEstadoFinancieroComp.validarBalance()) {
            return;
        }

        this.personaEstadoFinancieroComp.borrarRegistrosPivote();
        this.personaDetalleComponent.registro.tipoidentificaccatalogo = 7;
        this.personaDetalleComponent.registro.segmentopersonaccatalogo = 16;
        super.addMantenimientoPorAlias(this.personaJuridicaComponent.alias, this.personaJuridicaComponent.getMantenimiento(1));
        super.addMantenimientoPorAlias(this.personaDetalleComponent.alias, this.personaDetalleComponent.getMantenimiento(2));
        super.addMantenimientoPorAlias(this.personaDireccionComponent.alias, this.personaDireccionComponent.getMantenimiento(3));
        super.addMantenimientoPorAlias(this.personaRefComercialComponent.alias, this.personaRefComercialComponent.getMantenimiento(4));

        super.addMantenimientoPorAlias(
            this.personaEstadoFinancieroComp.alias,
            this.personaEstadoFinancieroComp.getMantenimiento(11)
        );
        // para adicionar otros entity bean super.addMantenimientoPorAlias('alias',mantenimiento);  pude ser de otros componentes
        super.grabar();

    }
    grabaMantenimiento(): void {
        if (this.ban) {
            this.lmantenimiento = []; // Encerar Mantenimiento
            if (!this.personaDireccionComponent.validarDireccionPrincipal()) {
                return;
            }

            if (!this.personaEstadoFinancieroComp.validarBalance()) {
                return;
            }

            this.personaEstadoFinancieroComp.borrarRegistrosPivote();
            this.personaDetalleComponent.registro.tipoidentificaccatalogo = 7;
            this.personaDetalleComponent.registro.segmentopersonaccatalogo = 16;
            super.addMantenimientoPorAlias(this.personaJuridicaComponent.alias, this.personaJuridicaComponent.getMantenimiento(1));
            super.addMantenimientoPorAlias(this.personaDetalleComponent.alias, this.personaDetalleComponent.getMantenimiento(2));
            super.addMantenimientoPorAlias(this.personaDireccionComponent.alias, this.personaDireccionComponent.getMantenimiento(3));
            super.addMantenimientoPorAlias(this.personaRefComercialComponent.alias, this.personaRefComercialComponent.getMantenimiento(4));

            // para adicionar otros entity bean super.addMantenimientoPorAlias('alias',mantenimiento);  pude ser de otros componentes
            super.grabar();
            this.ban = true;
        } else {
            this.lmantenimiento = []; // Encerar Mantenimiento
            super.addMantenimientoPorAlias(
                this.personaEstadoFinancieroComp.alias,
                this.personaEstadoFinancieroComp.getMantenimiento(11)
            );
            super.grabar();
            this.ban = false;
            this.banmensaje = true;
        }
    }

    grabar(): void {

        this.rqMantenimiento.c_pk_cpersona = this.personaDetalleComponent.registro.pk.cpersona;
        this.rqMantenimiento.anio = this.personaEstadoFinancieroComp.mcampos.aniobalance.getFullYear();
        this.rqMantenimiento.mes = this.personaEstadoFinancieroComp.mcampos.mescdetalle;
        this.actualizarInfoFinanciera = true;
        if (this.mod == 3 && this.tran == 2) {
            this.grabaCreacion();
        }
        if (this.mod == 3 && (this.tran == 11 || this.tran == 10)) {
            this.grabaMantenimiento();
        }

    }

    public crearDtoMantenimiento() {
        // No existe para el padre
    }



    public postCommit(resp: any) {

    }

    registrarVerificacionListasNegras(): void {
        this.lmantenimiento = [];

        this.rqMantenimiento.CODMODULOORIGEN = this.mod;
        this.rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
        this.rqMantenimiento.cmodulo = 3;
        this.rqMantenimiento.ctransaccion = 13;
        this.rqMantenimiento.identi = this.mcampos.cpersona;

        // Enviar solo como datos para poder registrar la solicitud de listas negras, se eliminan al registrar la lista negra paraque no grabe
        super.addMantenimientoPorAlias(this.personaDetalleComponent.alias, this.personaDetalleComponent.getMantenimiento(2));

        super.grabar();
    }


    /**Muestra lov de personas */
    mostrarLovPersonas(): void {
        this.lovPersonas.mfiltros.tipodepersona = 'J';
        if (this.tran === 7) {
            this.lovPersonas.mfiltrosesp.csocio = 'is not null';
        }
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;

            this.consultar();
        }
    }

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        this.catalogoDetalle = new CatalogoDetalleComponent(this.router, this.appService);
        // let mfiltroseg: any = {};
        // if (this.tran === 2) {
        //     mfiltroseg.clegal = 'MAN';
        // }
        var consSegmento: any = null;

        consSegmento = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 16 }, {}, { clegal: 'MAN' });

        consSegmento.cantidad = 50;
        this.addConsultaCatalogos('SEGMENTO', consSegmento, this.personaDetalleComponent.lsegmento, super.llenaListaCatalogo, 'pk.cdetalle');

        const consFunEst = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 17 }, {});
        consFunEst.cantidad = 50;
        this.addConsultaCatalogos('FUNEST', consFunEst, this.personaDetalleComponent.lfuncionestatal, super.llenaListaCatalogo, 'pk.cdetalle');

        const consZona = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 18 }, {});
        consZona.cantidad = 50;
        this.addConsultaCatalogos('ZOMA', consZona, this.personaDetalleComponent.lzona, super.llenaListaCatalogo, 'pk.cdetalle');

        this.catalogoDetalle.mfiltros.pk_ccatalogo = 7;
        this.catalogoDetalle.mfiltrosesp.pk_cdetalle = 'in(\'R\')';
        const conTipIdentificaicon = this.catalogoDetalle.crearDtoConsulta();
        this.addConsultaCatalogos('TIPOIDENT', conTipIdentificaicon, this.personaDetalleComponent.ltipoidentificacion, super.llenaListaCatalogo, 'pk.cdetalle');

        const conTipDireccion = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 9 }, {});
        conTipDireccion.cantidad = 100;
        this.addConsultaCatalogos('TIPDIRECCION', conTipDireccion, this.personaDireccionComponent.ltipodireccion, super.llenaListaCatalogo, 'pk.cdetalle');

        const consultaMesCatDetalle: Consulta = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.pk.cdetalle', { pk_ccatalogo: 4 }, {});
        consultaMesCatDetalle.cantidad = 20;
        this.addConsultaCatalogos('MES', consultaMesCatDetalle, this.personaEstadoFinancieroComp.lmes, super.llenaListaCatalogo, 'pk.cdetalle');

        this.crearDtoCatalogoBalance();
        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {
        this.personaEstadoFinancieroComp.postQueryCatalogos(resp);
        this.consultar();
        this.tabselect.emit({ indextab: 1 });
    }

    crearDtoCatalogoBalance() {
        // this.encerarConsulta();
        const mFilEspecialActivos: any = {
            "t.ccatalogopadre =": `'220' or t.ccatalogopadre in (select t.pk from TgenCatalogoNivel t where t.ccatalogopadre = '220')`
        };
        const sentenciaTieneHijo: string = `select case when count(*)>=1 then 1 else 0 end from TgenCatalogoNivel i where i.ccatalogopadre = t.pk`;
        const consultaActivo = super.crearConsulta(`TgenCatalogoNivel`, 'Y', 't.orden', {}, mFilEspecialActivos);
        consultaActivo.addSubqueryPorSentencia(sentenciaTieneHijo, 'tienehijo');
        consultaActivo.cantidad = 50;
        this.addConsultaCatalogos('ACTIVOS', consultaActivo, this.lcatalogo, super.llenaListaCatalogo);

        const mFilEspecialPasivos: any = {
            "t.ccatalogopadre =": `'221' or t.ccatalogopadre in (select t.pk from TgenCatalogoNivel t where t.ccatalogopadre = '221')`
        };

        const consultaPasivo = super.crearConsulta(`TgenCatalogoNivel`, 'Y', 't.orden', {}, mFilEspecialPasivos);
        consultaPasivo.addSubqueryPorSentencia(sentenciaTieneHijo, 'tienehijo');
        consultaPasivo.cantidad = 50;
        this.addConsultaCatalogos('PASIVOS', consultaPasivo, this.lcatalogo, super.llenaListaCatalogo);

        const mfiltrosespEstadoResultado = { "t.ccatalogopadre in": `(${this.codigoEstadoResultado})` };
        const consultaEstadoResultado = super.crearConsulta('TgenCatalogoNivel', 'Y', 't.orden', {}, mfiltrosespEstadoResultado);
        const sentencia: string = `select case when count(*)>=1 then 1 else 0 end from TgenCatalogoDetalle i where i.pk.ccatalogo = t.pk`
        consultaEstadoResultado.addSubqueryPorSentencia(sentencia, 'esdetalle')
        consultaEstadoResultado.cantidad = 50;
        this.addConsultaCatalogos('CATESTRESULTADO', consultaEstadoResultado, this.lcatalogo, super.llenaListaCatalogo);

        const mFilEspecialInd: any = {
            "t.ccatalogopadre like": `${this.codigoIndicadores} or t.ccatalogopadre in (select t.pk from TgenCatalogoNivel t where t.ccatalogopadre like '${this.codigoIndicadores}')`
        };
        const consultaIndicadores = super.crearConsulta('TgenCatalogoNivel', 'Y', 't.orden', {}, mFilEspecialInd);
        consultaIndicadores.cantidad = 50;
        this.addConsultaCatalogos('INDICADORES', consultaIndicadores, this.lcatalogo, super.llenaListaCatalogo);
    }

    tabPanelInformacionFinanciera(e: any) {
        let index: number = e.index;
        if (index == 7 && this.actualizarInfoFinanciera && !this.estaVacio(this.mcampos.cpersona)) {
            this.actualizarInfoFinanciera = false;
        }
    }

    emitirValidacionInformacion(posicion: number, cnivel: number) {
        this.linfovalidado[posicion].cnivel = cnivel;
        this.linfovalidado[posicion].cpersona = this.mcampos.cpersona;
        this.linfovalidado[posicion].idtramite = this.mcampos.idtramite;
        this.linfovalidado[posicion].ctipotarea = this.mcampos.ctipotarea;
        const validado = this.evaluarInformacionValidada();
        this.esValidoEmit.emit({ validado: validado, lregistros: this.linfovalidado });
    }


    evaluarInformacionValidada(): boolean | null {
        const tieneNull = this.linfovalidado.some(registro => registro.verificado === null);
        if (tieneNull) {
            return null;
        }
        //se valida primero cuantos check estan seleccionados y se emite el resultado
        // Verificar si todos los elementos de la lista son true
        const todosTrue = this.linfovalidado.every(elemento => elemento.verificado === true);

        // Si todos los elementos son true, retornar true; de lo contrario, retornar false
        return todosTrue;
    }
    onTabChange(event: any) {
        this.tabselect.emit({ indextab: event.index + 1 });
    }
}
