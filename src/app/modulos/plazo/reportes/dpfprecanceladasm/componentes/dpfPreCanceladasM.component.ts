import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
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
    selector: 'app-dpf-precanceladasm',
    templateUrl: 'dpfPreCanceladasM.html',
    standalone: true,
    imports: [SharedModule, JasperModule, LovUsuariosComponent],

})
export class DpfPreCanceladasMComponent extends BaseComponent implements OnInit {

    @ViewChild(LovUsuariosComponent, { static: false })
    private lovUsuarios: LovUsuariosComponent;

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild('plazo', { static: false })
    public jasper: JasperComponent;

    @ViewChild('precancelado', { static: false })
    public jasperPrecancelado: JasperComponent;

    @ViewChild('cancelado', { static: false })
    public jasperCancelado: JasperComponent;

    //public permitirTodo = false;
    //public permitirAgencia = false;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];
    public lagenciastotal: SelectItem[] = [{ label: '...', value: null }];
    public lagencias: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'DPFPRECANCELADAS', false, false);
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
            /*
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
            */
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
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, this.llenaListaCatalogo, 'pk.csucursal', null, false);

        const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
        consultaAgencia.cantidad = 500;
        this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);

        this.ejecutarConsultaCatalogos();

        const mfiltroparametrosReporteTodo = {};
        mfiltroparametrosReporteTodo['pk.codigo'] = 'REPORTEPERMITIRTODO';
        const consultaParamReporteTodo = super.crearConsulta('TplaParametros', 'N', 't.pk', mfiltroparametrosReporteTodo, null);
        this.addConsultaPorAlias('REPORTEPERMITIRTODO', consultaParamReporteTodo);

        const mfiltroparametrosReporteAgencia = {};
        mfiltroparametrosReporteAgencia['pk.codigo'] = 'REPORTEPERMITIRAGENCIA';
        const consultaParamReporteAgencia = super.crearConsulta('TplaParametros', 'N', 't.pk', mfiltroparametrosReporteAgencia, null);
        this.addConsultaPorAlias('REPORTEPERMITIRAGENCIA', consultaParamReporteAgencia);
        super.consultar();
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
        this.jasper.nombreReporteJasper = '6/dpf_precanceladas_mensual.jasper';
        this.jasper.nombreArchivo = 'DPF_PRECANCELADO_MENSUAL';

        // Agregar parametros
        //if (this.permitirTodo) {
        if (this.tran === 610) {
            if (this.mcampos.sucinicio) {
                this.jasper.parametros.csucursalope = this.mcampos.sucinicio.toString();
            } else {
                this.jasper.parametros.csucursalope = '0';
            }
            if (this.mcampos.ageinicio) {
                this.jasper.parametros.cagenciaope = this.mcampos.ageinicio.toString();
            } else {
                this.jasper.parametros.cagenciaope = '0';
            }
            if (this.mcampos.cpersona) {
                this.jasper.parametros.cpersonausuario = this.mfiltros.cpersona + "|long";
            } else {
                this.jasper.parametros.cpersonausuario = 0 + '|long';
            }
        } else {
            this.jasper.parametros.csucursalope = this.appService.dtoServicios.mradicacion.csucursal.toString();
            this.jasper.parametros.cagenciaope = this.appService.dtoServicios.mradicacion.cagencia.toString();
            if (this.tran === 310) {
                if (this.mcampos.cpersona) {
                    this.jasper.parametros.cpersonausuario = this.mcampos.cpersona + '|long';
                } else {
                    this.jasper.parametros.cpersonausuario = 0 + '|long';
                }
            } else {
                this.jasper.parametros.cpersonausuario = this.appService.dtoServicios.mradicacion['cp'] + '|long';
            }
        }

        this.jasper.parametros.finicio = this.fechaToInteger(this.mfiltros.finicio);
        this.jasper.parametros.ffin = this.fechaToInteger(this.mfiltros.ffin);

        this.jasper.generaReporteCore();
    }


    public descargarReportePrecancelado() {
        if (!this.mcampos.sucinicio && !this.mcampos.issucursalall) {
            super.mostrarMensajeError("Se nececita elegir una sucursal o todas".toUpperCase());
            return;
        }
        if ((this.mcampos.cpersona === undefined || this.mcampos.cpersona === null) && !this.mcampos.isusuarioall) {
            super.mostrarMensajeError("Se nececita elegir un usuario o todos".toUpperCase());
            return;
        }
        this.jasperPrecancelado.nombreReporteJasper = '6/dpfprecanceladas_ar.jasper';
        this.jasperPrecancelado.nombreArchivo = 'DPF_PRECANCELADO';
        if (this.mcampos.isagenciaall) {
            this.jasperPrecancelado.parametros.cagenciaope = 0;
        } else {
            this.jasperPrecancelado.parametros.cagenciaope = this.mcampos.ageinicio;
        }

        if (this.mcampos.issucursalall) {
            this.jasperPrecancelado.parametros.csucursalope = 0;
        } else {
            this.jasperPrecancelado.parametros.csucursalope = this.mcampos.sucinicio;
        }

        this.jasperPrecancelado.parametros.anio = new String(this.mcampos.anio.getFullYear());
        if (this.mcampos.isanioall) {
            this.jasperPrecancelado.parametros.mes = '0';
            this.jasperPrecancelado.parametros.dia = '0';
        } else {
            const rfecha: Date = this.mcampos.anio;
            this.jasperPrecancelado.parametros.mes = this.conversionMesString(rfecha.getMonth() + 1);
            this.jasperPrecancelado.parametros.dia = this.conversionMesString(rfecha.getDate());
        }

        if (this.mcampos.isusuarioall) {
            this.jasperPrecancelado.parametros.cpersonausuario = 0 + '|long';
        } else {
            this.jasperPrecancelado.parametros.cpersonausuario = this.mcampos.cpersona + '|long';
        }

        this.jasperPrecancelado.generaReporteCore();
    }

    selectAgeAll($event) {

        if ($event.checked) {
            this.mcampos.issucursalall = true;
        } else this.mcampos.issucursalall = false;
    }

    selectAll($event) {

        if ($event.checked) {
            this.mcampos.isagenciaall = true;
        } else this.mcampos.isagenciaall = false;
    }

    public descargarReporteCancelado() {
        if (!this.mcampos.sucinicio && !this.mcampos.issucursalall) {
            super.mostrarMensajeError("Se nececita elegir una sucursal o todas".toUpperCase());
            return;
        }
        if (!this.mcampos.cpersona && !this.mcampos.isusuarioall) {
            super.mostrarMensajeError("Se nececita elegir un usuario o todos".toUpperCase());
            return;
        }
        this.jasperCancelado.nombreReporteJasper = '6/dpfcanceladas_ar.jasper';
        this.jasperCancelado.nombreArchivo = 'DPF_CANCELADO';
        if (this.mcampos.isagenciaall) {
            this.jasperCancelado.parametros.cagenciaope = 0;
        } else {
            this.jasperCancelado.parametros.cagenciaope = this.mcampos.ageinicio;
        }

        if (this.mcampos.issucursalall) {
            this.jasperCancelado.parametros.csucursalope = 0;
        } else {
            this.jasperCancelado.parametros.csucursalope = this.mcampos.sucinicio;
        }

        this.jasperCancelado.parametros.anio = new String(this.mcampos.anio.getFullYear());
        if (this.mcampos.isanioall) {
            this.jasperCancelado.parametros.mes = '0';
            this.jasperCancelado.parametros.dia = '0';
        } else {
            const rfecha: Date = this.mcampos.anio;
            this.jasperCancelado.parametros.mes = this.conversionMesString(rfecha.getMonth() + 1);
            this.jasperCancelado.parametros.dia = this.conversionMesString(rfecha.getDate());
        }

        if (this.mcampos.isusuarioall) {
            this.jasperCancelado.parametros.cpersonausuario = 0 + '|long';;
        } else {
            this.jasperCancelado.parametros.cpersonausuario = this.mcampos.cpersona + '|long';;
        }

        this.jasperCancelado.generaReporteCore();
    }

    fijarLovUsuariosSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cusuario = reg.registro.mdatos.cusuario;
            this.mcampos.cpersona = reg.registro.mdatos.cpersona;
            this.mcampos.npersona = reg.registro.mdatos.npersona;
        }
    }

    mostrarLovUsuarios(): void {
        this.lovUsuarios.showDialog();
    }

    conversionMesString(mes: number): string {
        return mes.toString().length == 1 ? '0' + mes.toString() : mes.toString();
    }
}
