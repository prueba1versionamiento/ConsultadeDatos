import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovOperCarteraLegalComponent } from '@cima/modulos/cartera/lov/operacionlegal/componentes/lov.operCarteraLegal.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { environment } from "src/environments/environment";
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';
import { LovOperCarteraLegalModule } from '@cima/modulos/cartera/lov/operacionlegal/lov.operCarteraLegal.module';

@Component({
    selector: 'app-demanda',
    templateUrl: 'reasignacionAbogadoJudicial.html',
    standalone: true,
    imports: [SharedModule, LovOperCarteraLegalModule, LovUsuariosComponent],
})
export class ReasignacionAbogadoJudicialComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovOperCarteraLegalComponent, { static: false })
    private lovOperacion: LovOperCarteraLegalComponent;

    @ViewChild(LovUsuariosComponent, { static: true })
    private lovUsuarios: LovUsuariosComponent;

    private cProcesoOriginal: String;
    private eProcesoOriginal: String;
    private fProcesoOriginal: Date;
    private primeraConsultaJudicial: boolean;
    public lEstadosJudiciales: SelectItem[] = [{ label: '...', value: null }];
    public lAccionesProcesales: SelectItem[] = [{ label: '...', value: null }];
    private ccatalogoestadojudicial = '9445';
    private ccatalogoaccionprocesal = '9450';

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'DEMANDA', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        this.primeraConsultaJudicial = true;
        super.init(this.formFiltros);
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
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

    consultar() {
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    public postQuery(resp: any) {
    }

    validarFechaProceso() {
        if (!this.validarCambioCodigoProceso()) {
            if (this.fProcesoOriginal !== undefined && this.fProcesoOriginal !== null) {
                this.mcampos.fproceso = this.fProcesoOriginal;
            }
        }
    }

    validarCambioCodigoProceso(): boolean {
        return (this.cProcesoOriginal !== undefined && this.cProcesoOriginal !== null && this.rqMantenimiento.codproceso !== undefined && this.rqMantenimiento.codproceso !== null &&
            this.cProcesoOriginal.trim().replaceAll('-', '').replaceAll('_', '') !== this.rqMantenimiento.codproceso.trim().replaceAll('-', '').replaceAll('_', ''));
    }

    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        this.rqMantenimiento.coperacion = this.mcampos.coperacion;
        this.rqMantenimiento.fpresentaciondemanda = !this.estaVacio(this.mcampos.fpresentaciondemanda) ? (this.fechaToInteger(this.mcampos.fpresentaciondemanda)) : null
        this.rqMantenimiento.fprocesojudicial = !this.estaVacio(this.mcampos.fproceso) ? (this.fechaToInteger(this.mcampos.fproceso)) : null

        var codProceso = /^\d{5}-\d{4}-\d{5}$/.test(this.rqMantenimiento.codproceso);
        if (!codProceso) {
            return this.mostrarMensajeError("VERIFICAR FORMATO DE CODIGO DE PROCESO");
        }
        this.obtenerNombreEstadoJudicial();
        this.obtenerNombreAccionProcesal();
        super.grabar({ multiplecommit: false });
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    validaGrabar() {
        return super.validaFiltrosConsulta();
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }

    /**
     * La consulta se ejecuta en lov de operaciones vista.
     */
    public manejarDatosLovOperacionCartera(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        this.mcampos.coperacion = resp.OPERACION[0].coperacion;
        this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
        this.rqMantenimiento.codproceso = resp.OPERACION[0].codigoProceso;
        //this.rqMantenimiento.codproceso = this.rqMantenimiento.codproceso !== null ? this.rqMantenimiento.codproceso.padEnd(17, '_') : "";
        this.cProcesoOriginal = this.rqMantenimiento.codproceso;
        this.rqMantenimiento.comentariodemanda = resp.OPERACION[0].comentario;
        this.rqMantenimiento.cpersonaabogado = resp.OPERACION[0].cpersonaAbogado;
        this.rqMantenimiento.estadojudicial = resp.OPERACION[0].estadojudicial;
        this.eProcesoOriginal = this.rqMantenimiento.estadojudicial;
        this.mcampos.fproceso = this.integerToDate(resp.OPERACION[0].fproceso);
        this.fProcesoOriginal = this.mcampos.fproceso;
        this.mcampos.fpresentaciondemanda = this.integerToDate(resp.OPERACION[0].fpresentaciondemanda);
        this.mcampos.npersonaabogado = resp.OPERACION[0].npersonaabogado;
        this.mcampos.ccatalogoestadojudicial = resp.OPERACION[0].ccatalogoestadojudicial + "";
        this.mcampos.idestadojudicial = resp.OPERACION[0].ccatalogodetalleestado + "";
        this.mcampos.ccatalogoaccionprocesal = resp.OPERACION[0].ccatalogoaccionprocesal + "";
        this.mcampos.idaccionprocesal = resp.OPERACION[0].ccatalogodetalleaccion + "";
        this.consultar();
        this.primeraConsultaJudicial = true;
        this.consultarProcesosJudiciales();
    }

    /**Muestra lov de operaciones de cartera. */
    mostrarLovOperacionCartera(): void {
        this.lovOperacion.showDialogPersona();
    }

    /**Retorno de lov de operacion. */
    fijarLovOperacionCarteraSelec(reg: any): void {
        this.limpiarMensajes();
        this.mcampos.coperacion = reg.registro.coperacion;
        this.mcampos.cmoneda = reg.registro.cmoneda;
        this.rqMantenimiento.codproceso = reg.registro.codigoProceso;
        //this.rqMantenimiento.codproceso = this.rqMantenimiento.codproceso !== null ? this.rqMantenimiento.codproceso.padEnd(17, '_') : "";
        this.cProcesoOriginal = this.rqMantenimiento.codproceso;
        this.rqMantenimiento.comentariodemanda = reg.registro.comentario;
        this.rqMantenimiento.cpersonaabogado = reg.registro.cpersonaAbogado;
        this.rqMantenimiento.estadojudicial = reg.registro.estadojudicial;
        this.eProcesoOriginal = this.rqMantenimiento.estadojudicial;
        this.mcampos.fproceso = this.integerToDate(reg.registro.fproceso);
        this.fProcesoOriginal = this.mcampos.fproceso;
        this.mcampos.fpresentaciondemanda = this.integerToDate(reg.registro.fpresentaciondemanda);
        this.mcampos.npersonaabogado = reg.registro.npersonaabogado;
        this.consultar();
        this.primeraConsultaJudicial = true;
        this.consultarProcesosJudiciales();
    }

    mostrarLovUsuarios(): void {
        this.lovUsuarios.showDialog();
    }

    fijarLovUsuariosSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.rqMantenimiento.cpersonaabogado = reg.registro.mdatos.cpersona;
            this.mcampos.npersonaabogado = reg.registro.mdatos.npersona;
            this.mcampos.cusuario = reg.registro.mdatos.cusuario;
            this.consultar();
        }
    }

    public consultarProcesosJudiciales() {
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'JUDICATURA-SERVICIOS';
        rqConsulta.filtro = this.rqMantenimiento.codproceso;
        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.acumularmensajes = true;
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod == 'OK') {
                        if (resp.mdatos !== null) {
                            this.rqMantenimiento.estadojudicial = resp.mdatos.tipo;
                            this.mcampos.fproceso = new Date(resp.mdatos.fecha);
                            if (this.primeraConsultaJudicial) {
                                this.fProcesoOriginal = this.mcampos.fproceso;
                                this.eProcesoOriginal = this.rqMantenimiento.estadojudicial;
                            }
                        } else {
                            this.validadatosJudiciales();
                        }
                    } else {
                        this.validadatosJudiciales();
                    }
                    this.primeraConsultaJudicial = false;
                },
                error => {
                    this.acumularmensajes = true;
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                    this.primeraConsultaJudicial = false;
                });
    }

    validadatosJudiciales() {
        this.mostrarMensajeError('ERROR EN LA CONSULTA DE PROCESOS JUDICIALES ELECTRÓNICOS');
        if (!this.primeraConsultaJudicial) {
            this.rqMantenimiento.estadojudicial = this.eProcesoOriginal;
            this.mcampos.fproceso = this.fProcesoOriginal;
            this.rqMantenimiento.codproceso = this.cProcesoOriginal;
            this.mostrarMensajeWarn('LOS DATOS SE CAMBIARON AL ESTADO INICIAL');
        }
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaAcciones = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, { pk_ccatalogo: this.ccatalogoaccionprocesal, activo: true });
        consultaAcciones.cantidad = 100;
        this.addConsultaCatalogos('ACCIONESJUDICIALES', consultaAcciones, this.lAccionesProcesales, super.llenaListaCatalogo, 'pk.cdetalle');

        const consultaEstados = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, { pk_ccatalogo: this.ccatalogoestadojudicial, activo: true });
        consultaEstados.cantidad = 100;
        this.addConsultaCatalogos('ESTADOSJUDICIALES', consultaEstados, this.lEstadosJudiciales, super.llenaListaCatalogo, 'pk.cdetalle');

        this.ejecutarConsultaCatalogos();
    }

    obtenerNombreEstadoJudicial() {
        if (this.mcampos.idestadojudicial == undefined || this.mcampos.idestadojudicial == null) {
            return this.mostrarMensajeError("SE REQUIERE SELECCIONAR UN ESTADO JUDICIAL");
        }
        for (const i in this.lEstadosJudiciales) {
            if (this.lEstadosJudiciales.hasOwnProperty(i)) {
                const reg: any = this.lEstadosJudiciales[i];
                if (reg !== undefined && reg.value !== '' && reg.value !== null && reg.value == this.mcampos.idestadojudicial) {
                    this.rqMantenimiento.ccatalogodetalleestadojudicial = reg.value;
                    this.rqMantenimiento.ccatalogoestadojudicial = this.ccatalogoestadojudicial;
                    this.rqMantenimiento.estadojudicial = reg.label;
                    break;
                }
            }
        }
    }

    obtenerNombreAccionProcesal() {
        if (this.mcampos.idaccionprocesal == undefined || this.mcampos.idaccionprocesal == null) {
            return this.mostrarMensajeError("SE REQUIERE SELECCIONAR UNA ACCION PROCESAL");
        }
        for (const i in this.lAccionesProcesales) {
            if (this.lAccionesProcesales.hasOwnProperty(i)) {
                const reg: any = this.lAccionesProcesales[i];
                if (reg !== undefined && reg.value !== '' && reg.value !== null && reg.value == this.mcampos.idaccionprocesal) {
                    this.rqMantenimiento.ccatalogodetalleaccionprocesal = reg.value;
                    this.rqMantenimiento.ccatalogoaccionprocesal = this.ccatalogoaccionprocesal;
                    break;
                }
            }
        }
    }
}
