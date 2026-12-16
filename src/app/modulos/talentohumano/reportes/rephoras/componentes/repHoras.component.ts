import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';


@Component({
    selector: 'app-rep-horas',
    templateUrl: 'repHoras.html',
    standalone: true,
    imports: [SharedModule, JasperModule],
})
export class RepHorasComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(JasperComponent, { static: false })
    public jasper: JasperComponent;

    @ViewChild('lunesviernes', { static: false })
    public lunesviernes: JasperComponent;

    @ViewChild('sabadodomingo', { static: false })
    public sabadodomingo: JasperComponent;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];
    public lsucursales2: SelectItem[] = [];
    public lSucursalesOriginal: SelectItem[] = [];
    public lSucursales2Original: SelectItem[] = [];
    public lagenciastotal: any = [];
    public lagencias: SelectItem[] = [{ label: '...', value: null }];
    public todasLasSucursales = true;
    public permitirTodo = false;
    public esroltahu = 0;
    public identificacionAuxSession = '';
    public idtimbre = '';

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'TIMBRELUNVIER', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
    }

    actualizar() {
    }

    eliminar() {
    }

    cancelar() {
    }

    consultar() {

    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    public postQuery(resp: any) {
        if (resp.cod == 'OK') {
            this.identificacionAuxSession = resp.TPERPERSONADETALLE.identificacion;
            if (typeof (resp.THROLANALISTA) != "undefined") {
                let rolesAccionesTodo = resp.THROLANALISTA.texto != null ? resp.THROLANALISTA.texto : "";
                let listaRolesPermitidosTodo = rolesAccionesTodo.split(",");
                listaRolesPermitidosTodo.forEach(rol => {
                    if (rol == this.appService.crol) {
                        this.permitirTodo = true;
                        this.esroltahu = 1;
                    }
                });
            }
        }
    }

    grabar(): void {
        // No tiene grabar.
    }

    public postCommit(resp: any) {
    }

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 50;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, this.llenaListaCatalogo, 'pk.csucursal', null, false);

        const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
        consultaAgencia.cantidad = 500;
        this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);

        this.ejecutarConsultaCatalogos();
        const mfiltroparametrosReporteTodo = {
            't.pk.codigo =': "'TH-ROL-ANALISTA'"
        };
        const consultaParamReporteTodo = super.crearConsulta('TgenParametros', 'N', 't.pk', null, mfiltroparametrosReporteTodo);
        this.addConsultaPorAlias('THROLANALISTA', consultaParamReporteTodo);


        const mfiltroPersonaDetalle = {};
        mfiltroPersonaDetalle['pk_cpersona'] = this.appService.dtoServicios.mradicacion['cp'];
        const consultaPersonaDetalle = super.crearConsulta('TperPersonaDetalle', 'N', 't.pk.cpersona', mfiltroPersonaDetalle, null);
        this.addConsultaPorAlias('TPERPERSONADETALLE', consultaPersonaDetalle);

        super.consultar();
    }

    public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
        componente.lagenciastotal = pListaResp;
        componente.consultar();
    }

    // Actualiza sucursal de inicio y fin.
    public actualizarTodasSucursales() {
        this.cambiarTodas();
    }

    cambiarTodas(): void {

        this.lsucursales.forEach((a, i) => {
            if (Number(a.value) === Number(this.mcampos.sucinicio)) {
                this.lsucursales[i].label = 'TODAS';
                return;
            }
        });

        while (this.lsucursales2.length > 0) {
            this.lsucursales2.pop();
        }

        this.lSucursales2Original.forEach(a => {
            this.lsucursales2.push({ label: a.label, value: a.value });
        }
        );

        this.lsucursales2.forEach((a, j) => {
            if (Number(a.value) === Number(this.mcampos.sucfin)) {
                this.lsucursales2[j].label = 'TODAS';
                return;
            }
        });
    }

    fijarListaAgencias(csucursal: any) {

        this.lagencias = [];
        this.mcampos.ageinicio = 1;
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

    hasta(): void {

        while (this.lsucursales2.length > 0) {
            this.lsucursales2.pop();
        }

        this.lsucursales.forEach((a, i) => {
            if (Number(a.value) >= Number(this.mcampos.sucinicio)) {
                this.lsucursales2.push({ label: a.label, value: a.value });
            }
        });

    }

    public descargarReporteHoras(): void {
        this.lunesviernes.encerar();
        this.lunesviernes.nombreReporteJasper = '14/timbrelunvierfuncionario.jasper';
        this.lunesviernes.nombreArchivo = 'TIMBRE_EMPLEADOS_LUNES_A_VIERNES';

        //Agregar parametros
        this.lunesviernes.parametros.fdesde = this.fechaToInteger(this.mcampos.fdesde);
        this.lunesviernes.parametros.fhasta = this.fechaToInteger(this.mcampos.fhasta);
        this.jasper.parametros.esBI = false;
        this.lunesviernes.parametros.esBI = false;
        this.lunesviernes.parametros.esroltahu = this.esroltahu;

        if (this.todasLasSucursales) {
            this.lunesviernes.parametros.sucursalempleado = 0;
            this.lunesviernes.parametros.agencia = 0;
        }

        if (!this.todasLasSucursales) {

            if (this.mcampos.sucinicio != undefined && this.mcampos.sucinicio != null) {
                this.lunesviernes.parametros.sucursalempleado = this.mcampos.sucinicio;

            } else {
                this.lunesviernes.parametros.sucursalempleado = 0;
            }
            if (this.mcampos.ageinicio != undefined && this.mcampos.ageinicio != null) {
                this.lunesviernes.parametros.agencia = this.mcampos.ageinicio;
            } else {
                this.lunesviernes.parametros.agencia = 0;
            }

            if (this.mcampos.identificacion !== undefined && this.mcampos.identificacion !== null) {
                this.jasper.parametros.identificacionempleado = this.mcampos.identificacion;
            } else {
                this.jasper.parametros.identificacionempleado = '0';
            }

            if (this.mcampos.usuariozima !== undefined && this.mcampos.usuariozima !== null) {
                this.lunesviernes.parametros.cusuarioempleado = this.mcampos.usuariozima;
            } else {
                this.lunesviernes.parametros.cusuarioempleado = '0';
            }
        }
        else if (this.permitirTodo) {
            if (this.mcampos.usuariozima !== undefined && this.mcampos.usuariozima !== null) {
                this.lunesviernes.parametros.cusuarioempleado = this.mcampos.usuariozima;
            } else {
                this.lunesviernes.parametros.cusuarioempleado = '0';
            }
            if (this.mcampos.identificacion !== undefined && this.mcampos.identificacion !== null) {
                this.lunesviernes.parametros.identificacionempleado = this.mcampos.identificacion;
            } else {
                this.lunesviernes.parametros.identificacionempleado = '0';
            }
            if (this.mcampos.sucinicio !== undefined && this.mcampos.sucinicio !== null) {
                this.lunesviernes.parametros.sucursalempleado = this.mcampos.sucinicio;
            }
            else {
                this.lunesviernes.parametros.sucursalempleado = 0;
            }
            if (this.mcampos.ageinicio != undefined && this.mcampos.ageinicio != null) {
                this.lunesviernes.parametros.agencia = this.mcampos.ageinicio;
            } else {
                this.lunesviernes.parametros.agencia = 0
            }
        }
        else {
            if (this.identificacionAuxSession === undefined && this.identificacionAuxSession === null) {
                this.mostrarMensajeError('Problemas al obtener su identificación, comuníquese con el administrador.')
                return;
            }
            this.lunesviernes.parametros.identificacionempleado = this.identificacionAuxSession;
            this.lunesviernes.parametros.sucursalempleado = this.appService.dtoServicios.mradicacion.csucursal;
            this.lunesviernes.parametros.agencia = this.appService.dtoServicios.mradicacion.cagencia;
        }

        this.lunesviernes.generaReporteCore();
    }


    descargarReporteHorasExtras(): void {
        this.sabadodomingo.encerar();
        this.sabadodomingo.nombreReporteJasper = '14/timbressabdomfuncionario.jasper';
        this.sabadodomingo.nombreArchivo = 'TIMBRE_EMPLEADOS_SABADO_DOMINGO';

        this.sabadodomingo.parametros.fdesde = this.fechaToInteger(this.mcampos.fdesde);
        this.sabadodomingo.parametros.fhasta = this.fechaToInteger(this.mcampos.fhasta);
        this.sabadodomingo.parametros.esBI = false;
        this.sabadodomingo.parametros.esroltahu = this.esroltahu;

        if (!this.todasLasSucursales) {

            if (this.mcampos.sucinicio != undefined && this.mcampos.sucinicio != null) {
                this.sabadodomingo.parametros.sucursalempleado = this.mcampos.sucinicio;

            } else {
                this.sabadodomingo.parametros.sucursalempleado = 0;
            }
            if (this.mcampos.ageinicio != undefined && this.mcampos.ageinicio != null) {
                this.sabadodomingo.parametros.agencia = this.mcampos.ageinicio;
            } else {
                this.sabadodomingo.parametros.agencia = 0;
            }

            if (this.mcampos.identificacion !== undefined && this.mcampos.identificacion !== null) {
                this.sabadodomingo.parametros.identificacionempleado = this.mcampos.identificacion;
            } else {
                this.sabadodomingo.parametros.identificacionempleado = '0';
            }
            if (this.mcampos.usuariozima !== undefined && this.mcampos.usuariozima !== null) {
                this.sabadodomingo.parametros.cusuarioempleado = this.mcampos.usuariozima;
            } else {
                this.sabadodomingo.parametros.cusuarioempleado = '0';
            }
        }
        else if (this.permitirTodo) {
            if (this.mcampos.usuariozima !== undefined && this.mcampos.usuariozima !== null) {
                this.sabadodomingo.parametros.cusuarioempleado = this.mcampos.usuariozima;
            } else {
                this.sabadodomingo.parametros.cusuarioempleado = '0';
            }
            if (this.mcampos.identificacion !== undefined && this.mcampos.identificacion !== null) {
                this.sabadodomingo.parametros.identificacionempleado = this.mcampos.identificacion;
            } else {
                this.sabadodomingo.parametros.identificacionempleado = '0';
            }
            if (this.mcampos.sucinicio !== undefined && this.mcampos.sucinicio !== null) {
                this.sabadodomingo.parametros.sucursalempleado = this.mcampos.sucinicio;
            }
            else {
                this.sabadodomingo.parametros.sucursalempleado = 0;
            }
            if (this.mcampos.ageinicio != undefined && this.mcampos.ageinicio != null) {
                this.sabadodomingo.parametros.agencia = this.mcampos.ageinicio;
            } else {
                this.sabadodomingo.parametros.agencia = 0
            }
        }
        else {
            if (this.identificacionAuxSession === undefined && this.identificacionAuxSession === null) {
                this.mostrarMensajeError('Problemas al obtener su identificación, comuníquese con el administrador.')
                return;
            }

            this.sabadodomingo.parametros.identificacionempleado = this.identificacionAuxSession;
            this.sabadodomingo.parametros.sucursalempleado = this.appService.dtoServicios.mradicacion.csucursal;
            this.sabadodomingo.parametros.agencia = this.appService.dtoServicios.mradicacion.cagencia;
        }
        this.sabadodomingo.generaReporteCore();
    }
}
