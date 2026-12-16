import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { LovModulosComponent } from '@cima/modulos/generales/lov/modulos/componentes/lov.modulos.component';
import { environment } from 'src/environments/environment';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';

@Component({
    selector: 'app-especies-disponible-reasignar',
    templateUrl: 'especiesDisponiblesReasignar.html',
    standalone: false
})
export class EspeciesDisponiblesReasignarComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('lovUsuarios', { static: false })
    private lovusuarios: LovUsuariosComponent;

    @ViewChild('lovAsignar', { static: false })
    private lovasignar: LovUsuariosComponent;

    @ViewChild(LovModulosComponent, { static: false })
    private lovmodulo: LovModulosComponent;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];
    public lagencias: SelectItem[] = [{ label: '...', value: null }];

    public lagenciastotal: any = [];
    public lmodulos: SelectItem[] = [{ label: '...', value: null }];
    public lmodulosfiltrado: SelectItem[] = [{ label: '...', value: null }];
    public lrangoespeciedisponibleasignar: any = [];
    public rangoseleccionadoprocesar: any = [];
    public lespeciesobservaciones: any = [];
    public opcionProcesoConsulta: any[] = [];
    public estadoProcesoSeleccionado!: string;
    public mostrarDialogoAnular = false;
    public esReasignaControl = false;
    public esAnulacionControl = false;
    public esAnulacion = false;
    public validagrabar = false;
    public esReasignacion = false;

    public lrangoespeciesanular = [];
    ltipoespecie: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService, public alertService: AlertService) {
        super(router, appService, 'TgenEspecieRangoUsuario', 'TGENESPECIERANGOUSUARIO', false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();

        this.opcionProcesoConsulta = [
            { label: 'Reasignación', value: 'REA' },
            { label: 'Anulación', value: 'ANU' },
        ];
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        //
    }

    actualizar() {
        //  super.actualizar();
    }

    eliminar() {
        // super.eliminar();
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    consultar() {
        if (!this.estadoProcesoSeleccionado) {
            this.mostrarMensajeError('SELECCIONE PROCESO (REASIGNACIÓN / ANULACIÓN) A CONSULTAR');
            this.lregistros = [];
            return;
        } else if (this.estadoProcesoSeleccionado === 'REA') {
            this.crearDtoConsulta();
            super.consultar();
        } else {
            this.consultarCatalogosRangoEspecieAnular();
        }
    }

    public crearDtoConsulta() {
        this.fijarFiltrosConsulta();
        let consulta: any = {};

        if (this.estadoProcesoSeleccionado === 'REA') {
            this.mfiltrosesp.totalrango = ` != (t.totalusados + t.totalanulados) `;
            consulta = super.crearConsulta(this.entityBean, 'Y', 't.valorinicial', {}, this.mfiltrosesp, this.mfiltrosigual);
            consulta.addSubquery('TgenTipoEspecie', 'nombre', 'ntipoespecie', 'i.pk.ccompania = t.pk.ccompania and i.pk.ctipoespecie = t.pk.ctipoespecie');
        } else {
            consulta = super.crearConsulta('TgenEspecieControl', 'Y', 't.numespecie', null, null, this.mfiltrosigual);
        }
        consulta.cantidad = 2000;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
        this.mfiltrosigual = {};
        if (this.estadoProcesoSeleccionado === 'REA') {
            this.mfiltrosigual.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
            this.mfiltrosigual.pk_ctipoespecie = this.mcampos.ctipoespecie;
            this.mfiltrosigual.pk_csucursal = this.mcampos.sucinicio;
            this.mfiltrosigual.pk_cagencia = this.mcampos.ageinicio;
            this.mfiltrosigual.cusuario = this.mfiltros.cusuario;
        }
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);

        if (this.estadoProcesoSeleccionado === 'REA') {
            const lRegistroClonado = [...this.lregistros];
            const lregistrosAux = lRegistroClonado.map(item => {
                let existe = this.lrangoespeciedisponibleasignar.some(rango =>
                    rango.valorinicial === item.valorinicial &&
                    rango.valorfinal === item.valorfinal
                );
                return {
                    ...item,
                    disponibleasignar: existe
                }
            });
            this.lregistros = lregistrosAux;

            if (this.estaVacio(this.lregistros)) {
                this.mostrarMensajeError('USUARIO NO POSEE ESPECIES DISPONIBLES PARA REASIGNAR');
                return;
            }
        }
    }

    grabar(): void {

        if (!this.estadoProcesoSeleccionado) {
            this.mostrarMensajeError('SELECCIONE PROCESO (REASIGNACIÓN / ANULACIÓN) A CONSULTAR');
            return;
        } else {

            if (this.esReasignacion) {
                this.mostrarDialogoGenerico = false;
                this.rqMantenimiento.esReasignacion = true;
                this.rqMantenimiento.usuariodestino = this.mcampos.cusuarioasignar;
            } else {
                this.mostrarDialogoAnular = false;
                this.rqMantenimiento.esReasignacion = false;
            }

            this.rqMantenimiento.cespecierango = this.rangoseleccionadoprocesar.pk.cespecierango;
            this.rqMantenimiento.cespecierangoagencia = this.rangoseleccionadoprocesar.pk.cespecierangoagencia;
            this.rqMantenimiento.cespecierangousuario = this.rangoseleccionadoprocesar.pk.cespecierangousuario;
            this.rqMantenimiento.cespeciecsucursal = this.mcampos.sucinicio;
            this.rqMantenimiento.cespeciecagencia = this.mcampos.ageinicio;
            this.rqMantenimiento.cespeciecusuario = this.mfiltros.cusuario;
            this.rqMantenimiento.ctipoespecie = this.mcampos.ctipoespecie;
            super.grabar();
        }
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);

        if (resp.cod == 'OK' && this.esReasignaControl) {
            this.rqMantenimiento.esReasignacion = false;
            this.rqMantenimiento.valorinicial = null;
            this.rqMantenimiento.valorfinal = null;
            this.rqMantenimiento.comentario = null;
            this.esReasignaControl = false;
            this.esReasignacion = false;
            this.alertService.mostrarAlerta('ESPECIE(S) REASIGNADAS(S)', true);

            this.consultar();
            this.validagrabar = true;
        }

        if (resp.cod == 'OK' && this.esAnulacionControl) {
            this.rqMantenimiento.valorinicial = null;
            this.rqMantenimiento.valorfinal = null;
            this.rqMantenimiento.comentario = null;
            this.esAnulacionControl = false;
            this.esAnulacion = false;

            if (!this.estaVacio(resp.msgusu)) {
                this.alertService.mostrarAlerta(resp.msgusu, true);
            } else {
                this.alertService.mostrarAlerta('ESPECIE(S) ANULADA(S)', true);
            }
            this.consultar();
            this.validagrabar = true;
        }
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 100;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

        const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
        consultaAgencia.cantidad = 500;
        this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);

        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {
        if (!this.estadoProcesoSeleccionado) {
            return;
        } else {
            if (this.estadoProcesoSeleccionado === 'ANU') {
                this.lregistros = [];
                this.lregistros = resp.RANGOESPECIESANULAR || [];
                this.lespeciesobservaciones = resp.ListaAnulaciones || [];

                if (this.estaVacio(this.lregistros)) {
                    this.mostrarMensajeError('USUARIO NO POSEE ESPECIES DISPONIBLES PARA ANULAR');
                    return;
                }
            }
        }
    }

    public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
        componentehijo.lagenciastotal = pListaResp;

        this.componentehijo.mfiltrosigual.pk_csucursal = this.componentehijo.appService.dtoServicios.mradicacion.csucursal;
        this.componentehijo.mfiltrosigual.pk_cagencia = this.componentehijo.appService.dtoServicios.mradicacion.cagencia;
        this.componentehijo.fijarListaAgencias(this.componentehijo.mfiltrosigual.pk_csucursal);
    }

    fijarListaAgencias(csucursal: any) {
        this.mcampos.ageinicio = null;
        this.mcampos.cmodulo = null;
        this.mcampos.rango = null;
        this.mcampos.cusuarioespecie = null;
        this.lagencias = [];
        for (const i in this.lagenciastotal) {
            if (this.lagenciastotal.hasOwnProperty(i)) {
                const reg: any = this.lagenciastotal[i];
                if (reg !== undefined && reg.value !== null && reg.pk.csucursal === Number(csucursal)) {
                    this.lagencias.push({ label: reg.nombre, value: reg.pk.cagencia });
                }
            }
        }
    }

    mostrarLovUsuarios(): void {
        this.lovusuarios.mfiltrosigual.csucursal = this.mcampos.sucinicio;
        this.lovusuarios.showDialog();
    }

    fijarLovUsuariosSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltros.cusuario = reg.registro.mdatos.cusuario;
            this.mfiltros.cpersona = reg.registro.mdatos.cpersona;
            this.mcampos.npersona = reg.registro.mdatos.npersona;
        }
        this.lregistros = [];
        this.consultar();
    }

    mostrarLovAsignar(): void {
        this.lovasignar.mostrarSucursal = false;
        this.lovasignar.mfiltrosigual.csucursal = this.mcampos.sucinicio;
        this.lovasignar.showDialog();
    }

    fijarLovAsignarSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cusuarioasignar = reg.registro.mdatos.cusuario;
            this.mcampos.cpersonaasig = reg.registro.mdatos.cpersona;
            this.mcampos.npersonaasig = reg.registro.mdatos.npersona;
        }
    }

    mostrarLovModulo(): void {
        this.lovmodulo.showDialog();
    }

    fijarLovModulo(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cmodulo = reg.registro.pk;
            this.mcampos.nmodulo = reg.registro.nombre;
            this.mfiltrosigual.ctipoespecie = null;

            if (this.ltipoespecie.length > 1) {
                this.ltipoespecie = [{ label: '...', value: null }];
                this.mfiltros.cusuario = null;
                this.mcampos.npersona = null;
            }
            this.consultarCatalogosTipoEspecie();
        }
    }

    mostrarReasignarEspecies(reg: any) {
        this.rangoseleccionadoprocesar = reg;
        this.mostrarDialogoGenerico = true;
        this.esReasignaControl = true;
        this.esReasignacion = true;
    }

    mostrarAnularEspecies(reg: any) {
        this.rangoseleccionadoprocesar = reg;
        this.mostrarDialogoAnular = true;
        this.esAnulacionControl = true;
        this.fijarFiltrosAnulacion();
        this.esAnulacion = true;

        const consultaAnulaciones = super.crearConsulta('TgenEspecieControl', 'Y', 't.numespecie', null, null, this.mfiltrosigual);
        consultaAnulaciones.cantidad = 100;
        this.addConsultaCatalogos('ListaAnulaciones', consultaAnulaciones, this.lespeciesobservaciones, super.llenaListaCatalogo, 'pk');

        this.ejecutarConsultaCatalogos();
    }

    private fijarFiltrosAnulacion() {
        this.mfiltrosigual = {};
        this.mfiltrosigual.ctipoespecie = this.mcampos.ctipoespecie;
        this.mfiltrosigual.ccompania = this.rangoseleccionadoprocesar.pk.ccompania;
        this.mfiltrosigual.csucursal = this.mcampos.sucinicio;
        this.mfiltrosigual.cagencia = this.mcampos.ageinicio;
        this.mfiltrosigual.cusuario = this.mfiltros.cusuario;
        this.mfiltrosigual.cespecierango = this.rangoseleccionadoprocesar.pk.cespecierango;
        this.mfiltrosigual.cespecierangoagencia = this.rangoseleccionadoprocesar.pk.cespecierangoagencia;
        this.mfiltrosigual.cespecierangousuario = this.rangoseleccionadoprocesar.pk.cespecierangousuario;
        this.mfiltrosigual.vigente = false;
    }

    public cerrarDialogoAsignar() {
        this.mostrarDialogoGenerico = false;
        this.esReasignacion = false;
    }

    public cerrarDialogoAnular() {
        this.mostrarDialogoAnular = false;
        this.esAnulacion = false;
    }

    consultarCatalogosTipoEspecie(): void {
        if (this.estaVacio(this.mcampos.cmodulo)) {
            this.mostrarMensajeError('MODULO REQUERIDO');
            return;
        }
        this.lregistros = [];

        this.encerarConsultaCatalogos();
        const mfiltroEspecie = { pk_ccompania: this.appService.dtoServicios.mradicacion.ccompania, cmodulo: this.mcampos.cmodulo };
        const consTipoEspecie = super.crearConsulta('TgenTipoEspecie', 'Y', 't.nombre', null, null, mfiltroEspecie);
        consTipoEspecie.cantidad = 2000;
        this.addConsultaCatalogos('TIPOESPECIE', consTipoEspecie, this.ltipoespecie, super.llenaListaCatalogo, 'pk.ctipoespecie');

        this.ejecutarConsultaCatalogos();
    }

    consultarCatalogosRangoEspecieAnular(): void {
        if (this.estaVacio(this.mcampos.cmodulo)) {
            this.mostrarMensajeError('MODULO REQUERIDO');
            return;
        }

        if (this.estaVacio(this.mcampos.ctipoespecie)) {
            this.mostrarMensajeError('TIPO DE ESPECIE REQUERIDO');
            return;
        }

        this.lrangoespeciesanular = [];
        this.encerarConsultaCatalogos();

        const mfiltroEspecie: any = {};
        mfiltroEspecie.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        mfiltroEspecie.cusuario = this.mfiltros.cusuario;
        mfiltroEspecie.pk_csucursal = this.mcampos.sucinicio;
        mfiltroEspecie.pk_cagencia = this.mcampos.ageinicio;
        mfiltroEspecie.pk_ctipoespecie = this.mcampos.ctipoespecie;

        const consTipoEspecie = super.crearConsulta('TgenEspecieRangoUsuario', 'Y', 't.valorinicial', null, null, mfiltroEspecie);
        consTipoEspecie.addSubquery('TgenTipoEspecie', 'nombre', 'ntipoespecie', 'i.pk.ccompania = t.pk.ccompania and i.pk.ctipoespecie = t.pk.ctipoespecie');
        consTipoEspecie.cantidad = 2000;
        this.addConsultaCatalogos('RANGOESPECIESANULAR', consTipoEspecie, this.lrangoespeciesanular, null, null);

        this.ejecutarConsultaCatalogos();
    }

    ejecutarProceso(event: any) {
        if (!this.estadoProcesoSeleccionado) {
            this.mostrarMensajeError('SELECCIONE PROCESO (REASIGNACIÓN / ANULACIÓN) A CONSULTAR');
            this.lregistros = [];
            return;
        }

        if (this.estadoProcesoSeleccionado === 'REA') {
            this.consultar();
        } else {
            this.consultarCatalogosRangoEspecieAnular();
        }

    }
}