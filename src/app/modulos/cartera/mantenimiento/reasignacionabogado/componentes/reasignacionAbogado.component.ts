import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovOperCarteraLegalComponent } from '@cima/modulos/cartera/lov/operacionlegal/componentes/lov.operCarteraLegal.component';
import { environment } from "src/environments/environment";
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';
import { LovOperCarteraLegalModule } from '@cima/modulos/cartera/lov/operacionlegal/lov.operCarteraLegal.module';

@Component({
    selector: 'app-reasignacion-abogado',
    templateUrl: 'reasignacionAbogado.html',
    standalone: true,
    imports: [SharedModule, LovOperCarteraLegalModule, LovUsuariosComponent],
})
export class ReasignacionAbogadoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovOperCarteraLegalComponent, { static: false })
    private lovOperacion: LovOperCarteraLegalComponent;

    @ViewChild(LovUsuariosComponent, { static: false })
    private lovUsuarios: LovUsuariosComponent;

    public lestadoJudicial: SelectItem[] = [{ label: '...', value: null }];

    private cProcesoOriginal: String;
    private eProcesoOriginal: String;
    private fProcesoOriginal: Date;
    private primeraConsultaJudicial: boolean;
    private ccatalogoestadojudicial = '9445';

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'DEMANDA', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        this.primeraConsultaJudicial = true;
        super.init(this.formFiltros);
        this.mcampos.fmaxingdemanda = this.integerToDate(parseInt(this.appService.dtoServicios.mradicacion['fcontable']));
        this.mcampos.fmaximpulsoprocesal = this.integerToDate(parseInt(this.appService.dtoServicios.mradicacion['fcontable']));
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

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaClaseCred = super.crearConsulta("TgenCatalogoDetalle", "Y", "t.nombre", { pk_ccatalogo: 9445 }, {});
        consultaClaseCred.cantidad = 1000;
        this.addConsultaCatalogos("ESTADOSPROCESALES", consultaClaseCred, this.lestadoJudicial, super.llenaListaCatalogo, "pk.cdetalle");

        this.ejecutarConsultaCatalogos();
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
        this.obtenerNombreProcesal();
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
        this.rqMantenimiento.codproceso = this.rqMantenimiento.codproceso !== null ? this.rqMantenimiento.codproceso.padEnd(17, '_') : "";
        this.cProcesoOriginal = this.rqMantenimiento.codproceso;
        this.rqMantenimiento.comentariodemanda = resp.OPERACION[0].comentario;
        this.rqMantenimiento.cpersonaabogado = resp.OPERACION[0].cpersonaAbogado;
        this.rqMantenimiento.estadojudicial = resp.OPERACION[0].estadojudicial;
        this.lestadoJudicial.push(this.rqMantenimiento.estadojudicial);
        this.eProcesoOriginal = this.rqMantenimiento.estadojudicial;
        this.mcampos.fproceso = this.integerToDate(resp.OPERACION[0].fproceso);
        this.fProcesoOriginal = this.mcampos.fproceso;
        this.mcampos.fpresentaciondemanda = this.integerToDate(resp.OPERACION[0].fpresentaciondemanda);
        this.mcampos.npersonaabogado = resp.OPERACION[0].npersonaabogado;
        this.mcampos.cusuarioabogado = resp.OPERACION[0].usuarioabogado;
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
        this.rqMantenimiento.codproceso = this.rqMantenimiento.codproceso !== null ? this.rqMantenimiento.codproceso.padEnd(17, '_') : "";
        this.cProcesoOriginal = this.rqMantenimiento.codproceso;
        this.rqMantenimiento.comentariodemanda = reg.registro.comentario;
        this.rqMantenimiento.cpersonaabogado = reg.registro.cpersonaAbogado;
        this.rqMantenimiento.estadojudicial = reg.registro.estadojudicial;
        this.lestadoJudicial.push(this.rqMantenimiento.estadojudicial);
        this.eProcesoOriginal = this.rqMantenimiento.estadojudicial;
        this.mcampos.fproceso = this.integerToDate(reg.registro.fproceso);
        this.fProcesoOriginal = this.mcampos.fproceso;
        this.mcampos.fpresentaciondemanda = this.integerToDate(reg.registro.fpresentaciondemanda);
        this.mcampos.cusuarioabogado = reg.registro.usuarioabogado;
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
            this.mcampos.cusuarioabogado = reg.registro.mdatos.cusuario;
            this.mcampos.npersonaabogado = reg.registro.mdatos.npersona;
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
                            this.lestadoJudicial.push(this.rqMantenimiento.estadojudicial);
                            this.mcampos.fproceso = new Date(resp.mdatos.fecha);
                            this.rqMantenimiento.comentariodemanda = resp.mdatos.actividad;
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

    obtenerNombreProcesal() {
        for (const i in this.lestadoJudicial) {
            if (this.lestadoJudicial.hasOwnProperty(i)) {
                const reg: any = this.lestadoJudicial[i];
                if (reg !== undefined && reg.value !== '' && reg.value !== null && reg.value == this.rqMantenimiento.estadojudicial) {
                    this.rqMantenimiento.ccatalogoestadojudicial = this.ccatalogoestadojudicial;
                    this.rqMantenimiento.ccatalogodetalleestadojudicial = reg.value;
                    this.rqMantenimiento.estadojudicial = reg.label;
                    this.lestadoJudicial.push(this.rqMantenimiento.estadojudicial);
                    break;
                }
            }
        }
    }

}
