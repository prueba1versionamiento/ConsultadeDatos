import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../../util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-dpf-canceladas',
    templateUrl: 'dpfCanceladas.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent, JasperModule]
})
export class DpfCanceladasComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild('plazo', { static: false })
    public jasper: JasperComponent;


    public lsucursales: SelectItem[] = [{ label: '...', value: null }];
    public lagenciastotal: SelectItem[] = [{ label: '...', value: null }];
    public lagencias: SelectItem[] = [{ label: '...', value: null }];



    public permitirTodo = false;
    public permitirAgencia = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'DPFCANCELADAS', false, false);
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

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 50;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

        const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
        consultaAgencia.cantidad = 500;
        this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);

        const mfiltroparametrosReporteTodo = {};
        mfiltroparametrosReporteTodo['pk.codigo'] = 'REPORTEPERMITIRTODO';
        const consultaParamReporteTodo = super.crearConsulta('TplaParametros', 'N', 't.pk', mfiltroparametrosReporteTodo, null);
        this.addConsultaPorAlias('REPORTEPERMITIRTODO', consultaParamReporteTodo);

        const mfiltroparametrosReporteAgencia = {};
        mfiltroparametrosReporteAgencia['pk.codigo'] = 'REPORTEPERMITIRAGENCIA';
        const consultaParamReporteAgencia = super.crearConsulta('TplaParametros', 'N', 't.pk', mfiltroparametrosReporteAgencia, null);
        this.addConsultaPorAlias('REPORTEPERMITIRAGENCIA', consultaParamReporteAgencia);
        super.consultar();

        this.ejecutarConsultaCatalogos();
    }

    public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
        componente.lagenciastotal = pListaResp;
        componente.consultar();
    }


    fijarListaAgencias(csucursal: any) {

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

    public descargarReporte(): void {
        this.jasper.encerar();
        this.jasper.nombreReporteJasper = '6/dpf_canceladas.jasper';
        this.jasper.nombreArchivo = 'DPF_CANCELADAS';

        // Agregar parametros
        if (this.permitirTodo) {

            if (this.mcampos.sucinicio != undefined && this.mcampos.sucinicio != null) {
                this.jasper.parametros.csucursalope = this.mcampos.sucinicio.toString();
            } else {
                this.jasper.parametros.csucursalope = '0';
            }
            if (this.mcampos.ageinicio != undefined && this.mcampos.ageinicio != null) {
                this.jasper.parametros.cagenciaope = this.mcampos.ageinicio.toString();
            } else {
                this.jasper.parametros.cagenciaope = '0';
            }
            if (this.mfiltros.cpersona != undefined && this.mfiltros.cpersona != null) {
                this.jasper.parametros.cpersonausuario = this.mfiltros.cpersona + "|long";
            } else {
                this.jasper.parametros.cpersonausuario = 0 + '|long';
            }
        } else {
            this.jasper.parametros.csucursalope = this.appService.dtoServicios.mradicacion.csucursal.toString();
            this.jasper.parametros.cagenciaope = this.appService.dtoServicios.mradicacion.cagencia.toString();
            if (this.permitirAgencia) {
                this.jasper.parametros.cpersonausuario = 0 + '|long';
            } else {
                this.jasper.parametros.cpersonausuario = this.appService.dtoServicios.mradicacion['cp'] + '|long';
            }

        }
        this.jasper.parametros.anio = this.mcampos.anio;
        this.jasper.parametros.mes = this.validarParametro(this.mcampos.mes);
        this.jasper.parametros.dia = this.validarParametro(this.mcampos.dia);
        this.jasper.generaReporteCore();
    }

    validarParametro(value: String) {
        const valNumero = Number(value);
        if (value == "" || value == "0" || valNumero == 0) {
            return '0';
        }
        if (valNumero < 10 && value.length == 1) {
            return '0' + value;
        }
        return value;
    }
}
