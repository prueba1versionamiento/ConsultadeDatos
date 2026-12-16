import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';

@Component({
    selector: 'app-premiocertificado',
    templateUrl: 'PremioCertificado.html',
    standalone: true,
    imports: [SharedModule, JasperModule, LovUsuariosComponent]
})
export class PremioCertificadoComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(LovUsuariosComponent, { static: false })
    private lovUsuarios: LovUsuariosComponent;

    @ViewChild('vista', { static: false })
    public jasper: JasperComponent;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];
    public lagenciastotal: SelectItem[] = [{ label: '...', value: null }];
    public lagencias: SelectItem[] = [{ label: '...', value: null }];

    public permitirTodo = false;
    public permitirAgencia = false;
    public todasLasSucursales = true;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'SOBRANTEFALTANTECAJA', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
    }

    crearNuevo() {
    }

    actualizar() {
    }

    eliminar() {
    }

    cancelar() {
    }

    // Inicia CONSULTA *********************
    consultar() {
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Muestra lov de personas */
    mostrarLovPersona(): void {
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonaSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltros.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
        }
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {

        if (resp.cod == 'OK') {

            if (typeof (resp.REPORTEPERMITIRAGENCIA) != "undefined") {
                let rolesAccionesAgencia = resp.REPORTEPERMITIRAGENCIA.texto != null ? resp.REPORTEPERMITIRAGENCIA.texto : "";
                let listaRolesPermitidosAgencia = rolesAccionesAgencia.split(",");
                listaRolesPermitidosAgencia.forEach(rol => {
                    if (rol == this.appService.crol) {
                        this.permitirAgencia = true;

                    }
                });
            }

            if (typeof (resp.REPORTEPERMITIRTODO) != "undefined") {
                let rolesAccionesTodo = resp.REPORTEPERMITIRTODO.texto != null ? resp.REPORTEPERMITIRTODO.texto : "";
                let listaRolesPermitidosTodo = rolesAccionesTodo.split(",");
                listaRolesPermitidosTodo.forEach(rol => {
                    if (rol == this.appService.crol) {
                        this.permitirTodo = true;

                    }
                });
            }
        }
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
    }

    public postCommit(resp: any) {
    }

    /**Muestra lov de usuarios */
    mostrarLovUsuarios(): void {
        if (this.permitirAgencia) {
            this.lovUsuarios.mostrarSucursal = false;
            this.lovUsuarios.mfiltrosigual.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        }
        if (this.permitirTodo) {
            this.lovUsuarios.mfiltrosigual.csucursal = ""
            this.lovUsuarios.mostrarSucursal = true;
        }

        this.lovUsuarios.showDialog();
        if (this.lovUsuarios.mfiltrosigual.csucursal != undefined && this.lovUsuarios.mfiltrosigual.csucursal != null
            && this.lovUsuarios.mfiltrosigual.csucursal != "")
            this.lovUsuarios.consultar();
    }

    /**Retorno de lov de usuarios. */
    fijarLovUsuariosSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltros.cusuario = reg.registro.mdatos.cusuario;
            this.mfiltros.cpersona = reg.registro.mdatos.cpersona;
            this.mcampos.npersona = reg.registro.mdatos.npersona;
        }
    }

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 50;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

        const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
        consultaAgencia.cantidad = 500;
        this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);

        this.ejecutarConsultaCatalogos();
        const mfiltroparametrosReporteTodo = {};
        mfiltroparametrosReporteTodo['pk.codigo'] = 'REPORTEPERMITIRTODOCERTIFICADO';
        const consultaParamReporteTodo = super.crearConsulta('TvisParametros', 'N', 't.pk', mfiltroparametrosReporteTodo, null);
        this.addConsultaPorAlias('REPORTEPERMITIRTODO', consultaParamReporteTodo);

        const mfiltroparametrosReporteAgencia = {};
        mfiltroparametrosReporteAgencia['pk.codigo'] = 'REPORPERMITEAGENCIACERTIFIDO';
        const consultaParamReporteAgencia = super.crearConsulta('TvisParametros', 'N', 't.pk', mfiltroparametrosReporteAgencia, null);
        this.addConsultaPorAlias('REPORTEPERMITIRAGENCIA', consultaParamReporteAgencia);
        super.consultar();
    }

    public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
        componente.lagenciastotal = pListaResp;
        componente.consultar();
    }

    fijarListaAgencias(csucursal: any) {
        this.lovUsuarios.mfiltrosigual.csucursal = this.mcampos.sucinicio;
        this.lagencias = [];
        if (this.mcampos.sucinicio != undefined && this.mcampos.sucinicio != null)
            this.mcampos.ageinicio = 1;
        else
            this.mcampos.ageinicio = null;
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

    public actualizarTodasSucursales() {
        this.lovUsuarios.mfiltrosigual.csucursal = null;
        this.mcampos.sucinicio = null;
        this.mcampos.ageinicio = null;
        this.lovUsuarios.lregistros = [];
    }

    public descargarReporte(): void {

        this.jasper.encerar();
        this.jasper.nombreReporteJasper = '5/certificadoreporte.jasper';
        this.jasper.nombreArchivo = 'REPORTE DE CERTIFICADOS';
        //Agregar parametros

        if (this.permitirTodo) {

            if (this.mcampos.sucinicio != undefined && this.mcampos.sucinicio != null) {
                this.jasper.parametros.csucursalope = this.mcampos.sucinicio;
            } else {
                this.jasper.parametros.csucursalope = 0;
            }
            if (this.mcampos.ageinicio != undefined && this.mcampos.ageinicio != null) {
                this.jasper.parametros.cagenciaope = this.mcampos.ageinicio;
            } else {
                this.jasper.parametros.cagenciaope = 0;
            }
            if (this.mfiltros.cpersona != undefined && this.mfiltros.cpersona != null) {
                this.jasper.parametros.cpersonagestor = this.mfiltros.cpersona + "|long";
            } else {
                this.jasper.parametros.cpersonagestor = 0 + "|long";
            }
        } else {
            this.jasper.parametros.csucursalope = this.appService.dtoServicios.mradicacion.csucursal;
            this.jasper.parametros.cagenciaope = this.appService.dtoServicios.mradicacion.cagencia;
            if (this.permitirAgencia) {
                if (this.mfiltros.cpersona != undefined && this.mfiltros.cpersona != null) {
                    this.jasper.parametros.cpersonagestor = this.mfiltros.cpersona + "|long";
                } else {
                    this.jasper.parametros.cpersonagestor = 0 + "|long";
                }
            } else {
                this.jasper.parametros.cpersonagestor = this.mfiltros.cpersona + "|long";
            }
        }

        this.jasper.parametros.fechainicio = this.fechaToInteger(this.mfiltros.finicio);
        this.jasper.parametros.fechafin = this.fechaToInteger(this.mfiltros.ffin);

        this.jasper.generaReporteCore();
    }
}
