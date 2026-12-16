import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { environment } from 'src/environments/environment';
import { LovUsuariosComponent } from '../../lov/usuarios/componentes/lov.usuarios.component';
import { LovVentanillasExtensionComponent } from '@cima/modulos/generales/lov/ventanillasextension/componentes/lov.ventanillasextension.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-usuario-detalle',
    templateUrl: '_usuarioDetalle.html',
    standalone: true,
    imports: [SharedModule, LovUsuariosComponent, LovVentanillasExtensionComponent]
})
export class UsuarioDetalleComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('tbldenomina', { static: false }) tbldenomina: ElementRef;

    @ViewChild(LovUsuariosComponent, { static: false })
    private lovUsuarios: LovUsuariosComponent;

    @ViewChild(LovVentanillasExtensionComponent, { static: false })
    private lovVetanilla: LovVentanillasExtensionComponent;

    public lidiomas: SelectItem[] = [{ label: '...', value: null }];
    public lcanales: SelectItem[] = [{ label: '...', value: null }];
    public lareas: SelectItem[] = [{ label: '...', value: null }];
    public lsucursales: SelectItem[] = [{ label: '...', value: null }];
    public lagenciastotal: any = [];
    public lagencias: SelectItem[] = [{ label: '...', value: null }];
    public lcargostotal: any = [];
    public lcargos: SelectItem[] = [{ label: '...', value: null }];

    public desabilita = false;

    maxCaracteres: number = 100;
    mostrarCamposUsuario: boolean = false;
    mostrarCargosUsuario: boolean = false;
    cargoTalentoHumano: number = null;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TsegUsuarioDetalle', 'USUARIODETALLE', true);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init();
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        if (this.tran == 58) {
            this.registro.cpersona = this.mcampos.cpersona;
        }
        this.registro.optlock = 0;
    }

    actualizar() {
        super.actualizar();
    }

    eliminar() {
        super.eliminar();
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    public habilitarEdicion(): boolean {
        if (this.estaVacio(this.mfiltrosigual.cpersona)) {
            this.mostrarMensajeError('PERSONA REQUERIDA');
            return false;
        }
        return super.habilitarEdicion();
    }

    // Inicia CONSULTA *********************

    consultar() {
        super.encerarConsulta();
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'N', 't.pk.cusuario', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
        this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        this.registro.esnuevo = true;
        if (this.registro.csucursal !== undefined) {
            this.fijarListaAgencias(this.registro.csucursal);
        }

        if (resp.PERSONANATURAL !== undefined) {
            this.llenarAlias(resp.PERSONANATURAL);
            this.llenarCargo(resp.PERSONANATURAL);
            this.activarLlenadoAutomatico();
        }
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.actualizar();
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }

    public cambiarSucursal(event: any) {
        this.fijarListaAgencias(Number(event.value));
    }

    fijarListaAgencias(csucursal: any) {
        this.lagencias = [];
        this.lagencias.push({ label: '...', value: null });
        for (const i in this.lagenciastotal) {
            if (this.lagenciastotal.hasOwnProperty(i)) {
                const reg: any = this.lagenciastotal[i];
                if (reg !== undefined && reg.value !== null && reg.pk.csucursal === Number(csucursal)) {
                    this.lagencias.push({ label: reg.nombre, value: reg.pk.cagencia });
                }
            }
        }
    }

    consultarCatalogos(): any {
        this.limpiarMensajes();
        this.lconsulta = [];
        this.llenarConsultaCatalogos();

        this.appService.dtoServicios.ejecutarConsultaRest(this.getRequestConsulta('C'), { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.manejaRespuestaCatalogos(resp);
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    llenarConsultaCatalogos(): void {
        const consultaIdioma = super.crearConsulta('TgenIdioma', 'Y', 't.nombre', {}, {});
        consultaIdioma.cantidad = 50;
        this.addConsultaPorAlias('IDOMA', consultaIdioma);

        const consultaCanal = super.crearConsulta('TgenCanales', 'Y', 't.nombre', {}, {});
        consultaCanal.cantidad = 50;
        this.addConsultaPorAlias('CANALES', consultaCanal);

        const consultaArea = super.crearConsulta('TgenArea', 'Y', 't.nombre', {}, {}, { "activo": 1 });
        consultaArea.cantidad = 1000;
        this.addConsultaPorAlias('AREA', consultaArea);

        const consultaSocursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSocursal.cantidad = 500;
        this.addConsultaPorAlias('SUCURSAL', consultaSocursal);

        const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
        consultaAgencia.cantidad = 2000;
        this.addConsultaPorAlias('AGENCIA', consultaAgencia);

        const consultaCargos = super.crearConsulta('TgenCargo', 'Y', 't.nombre', {}, {});
        consultaCargos.cantidad = 500;
        this.addConsultaPorAlias('CARGOS', consultaCargos);

        const mfiltroparametros = {};
        mfiltroparametros['pk.codigo'] = 'CREAR_COD_USUARIO_AUTOMATICO';
        const consultaParamMontoMaximo = super.crearConsulta('TgenParametros', 'N', 't.pk', mfiltroparametros, null);
        this.addConsultaPorAlias('TGENPARAMETROS', consultaParamMontoMaximo);

        const mfiltrop = {};
        mfiltrop['pk.codigo'] = 'MOSTRAR_CARGO_EN_CREAR_USUARIO';
        const consultaParam = super.crearConsulta('TgenParametros', 'N', 't.pk', mfiltrop, null);
        this.addConsultaPorAlias('MOSTRARCARGOS', consultaParam);

    }

    /**Manejo respuesta de consulta de catalogos. */
    private manejaRespuestaCatalogos(resp: any) {
        const msgs = [];
        if (resp.cod === 'OK') {
            this.llenaListaCatalogo(this.lidiomas, resp.IDOMA);
            this.llenaListaCatalogo(this.lcanales, resp.CANALES);
            this.llenaListaCatalogo(this.lareas, resp.AREA, 'pk.carea');
            this.llenaListaCatalogo(this.lsucursales, resp.SUCURSAL, 'pk.csucursal');
            this.lagenciastotal = resp.AGENCIA;

            this.lcargostotal = resp.CARGOS;
            this.validarParametroUsuario(resp.TGENPARAMETROS);
            this.validarCargoUsuario(resp.MOSTRARCARGOS);

        }
        this.lconsulta = [];
    }

    /**Validar parametro para crear usuario. */
    private validarParametroUsuario(parametros: any) {
        this.mostrarCamposUsuario = parametros.texto === 'true';
    }

    /**Validar parametro para mostrar cargos usuario. */
    private validarCargoUsuario(parametros: any) {
        this.mostrarCargosUsuario = parametros.texto === 'true';
    }


    llenarAlias(resp: any) {
        const primernombre = resp?.primernombre;
        const apellidopaterno = resp?.apellidopaterno;
        const apellidomaterno = resp?.apellidomaterno;
        if (primernombre !== undefined) {
            const appelido = apellidopaterno ?? apellidomaterno;
            this.registro.sobrenombre = primernombre.charAt(0) + appelido;
        }
    }

    llenarCargo(resp: any) {
        const ccargo = resp?.mdatos?.ccargo;
        const carea = resp?.mdatos?.carea;
        if (ccargo !== undefined && carea !== undefined) {
            this.cargoTalentoHumano = ccargo
            this.fijarListaCargos(ccargo, carea);
        }

    }

    activarLlenadoAutomatico() {
        this.registro.mdatos.esautomatico = this.mostrarCamposUsuario;
    }

    fijarListaCargos(ccargo: number, carea: number) {
        this.lcargos = [];
        this.lcargos.push({ label: '...', value: null });
        for (const i in this.lcargostotal) {
            if (this.lcargostotal.hasOwnProperty(i)) {
                const reg: any = this.lcargostotal[i];
                if (reg !== undefined && reg.pk.carea === carea && reg.pk.ccargo === ccargo) {
                    this.lcargos.push({ label: reg.nombre, value: reg.pk.ccargo });
                }
            }
        }
    }

    encerarcusuario(event: any) {
        if (event === true) {
            this.registro.pk.cusuario = '';
        }
    }

    /**Muestra lov de usuarios */
    mostrarLovUsuarios(): void {
        this.lovUsuarios.showDialog();
    }

    /**Retorno de lov de usuarios. */
    fijarLovUsuariosSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.cusuariocustodio = reg.registro.mdatos.cusuario;
            this.mcampos.npersona = reg.registro.mdatos.npersona;
            setTimeout(() => {
                this.tbldenomina['el'].nativeElement.getElementsByTagName('input')[0].focus();
            }, 100);
        }
    }

    /**Muestra lov de ventanillas */
    mostrarLovVentanilla(): void {
        if (this.estaVacio(this.registro.cagencia) || this.estaVacio(this.registro.csucursal)) {
            return this.mostrarMensajeError('DEBE SELECCIONAR UNA SUCURSAL CON SU RESPECTIVA AGENCIA');
        }

        this.limpiarMensajes();

        this.lovVetanilla.mfiltrosigual.pk_csucursal = this.registro.csucursal;
        this.lovVetanilla.mfiltrosigual.pk_cagencia = this.registro.cagencia;
        this.lovVetanilla.mfiltrosigual.pk_ccompania = this.registro.pk.ccompania;
        this.lovVetanilla.showDialog();
        this.lovVetanilla.consultar();
    }

    /**Retorno de lov de ventanillas. */
    fijarLovVentanillaSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.cventanillaextension = reg.registro.pk.cventanillaextension;
            this.registro.mdatos.nventanilla = reg.registro.nombre;
        }
    }
}
