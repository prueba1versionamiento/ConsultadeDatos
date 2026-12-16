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
    selector: 'app-sorteo-casas',
    templateUrl: 'sorteoCasas.html',
    standalone: true,
    imports: [SharedModule, JasperModule, LovUsuariosComponent]
})
export class SorteoCasasComponent extends BaseComponent implements OnInit {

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

    public lzonastotal: SelectItem[] = [{ label: '...', value: null }];
    public lzonas: SelectItem[] = [{ label: '...', value: null }];

    public lcodsorteo: SelectItem[] = [{ label: '...', value: null }];

    //public permitirTodo = false;
    //public permitirAgencia = false;
    public todasLasSucursales = true;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'SORTEOCASAS', false, false);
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

    /**Muestra lov de usuarios */
    mostrarLovUsuarios(): void {
        this.lovUsuarios.showDialog();
    }

    /**Retorno de lov de usuarios. */
    fijarLovUsuariosSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cusuario = reg.registro.mdatos.cusuario;
            this.mcampos.npersona = reg.registro.mdatos.npersona;
            this.mcampos.cpersona = reg.registro.mdatos.cpersona;
        }
    }

    public actualizarTodasSucursales() {
        this.mcampos.sucinicio = null;
        this.mcampos.ageinicio = null;
    }

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const consSorteo = super.crearConsulta('TvisSorteo', 'Y', 't.nombre', {}, {});
        consSorteo.cantidad = 20;
        this.addConsultaCatalogos('SORTEO', consSorteo, this.lcodsorteo, super.llenaListaCatalogo, 'pk.csorteo');


        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 50;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

        const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
        consultaAgencia.cantidad = 500;
        this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);

        let filtroespecial = {
            "t.pk.ctipoespecie like": "'Z%'"
        };
        const consultaZonas = super.crearConsulta('TgenTipoEspecie', 'Y', 't.nombre', {}, filtroespecial);
        consultaZonas.cantidad = 50;
        this.addConsultaCatalogos('ZONAS', consultaZonas, this.lzonas, super.llenaListaCatalogo, 'pk.ctipoespecie');

        this.ejecutarConsultaCatalogos();
        const mfiltroparametrosReporteTodo = {
            't.pk.codigo =': "'REPORTEPERMITIRTODO'"
        };
        const consultaParamReporteTodo = super.crearConsulta('TvisParametros', 'N', 't.pk', null, mfiltroparametrosReporteTodo);
        this.addConsultaPorAlias('REPORTEPERMITIRTODO', consultaParamReporteTodo);

        const mfiltroparametrosReporteAgencia = {
            't.pk.codigo =': "'REPORTEPERMITIRAGENCIA'"
        };
        const consultaParamReporteAgencia = super.crearConsulta('TvisParametros', 'N', 't.pk', null, mfiltroparametrosReporteAgencia);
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

        this.jasper.encerar();
        if (this.mcampos.sorteo == 1) {
            this.jasper.nombreReporteJasper = '5/graficoscasa.jasper';
            this.jasper.agregarReporte('5/depositoparacasa.jasper');
        } else {
            this.jasper.nombreReporteJasper = '5/graficoscasa2023.jasper';
            this.jasper.agregarReporte('5/depositoparacasa2023.jasper');
        }
        this.jasper.nombreArchivo = 'DEPOSITOS_EN_CERTIFICADO_APORTACION_SORTEO_CASA';
        this.jasper.parametros.csorteo = this.mcampos.sorteo;
        //Agregar parametros

        //if (this.permitirTodo) {
        if (this.tran === 626) {

            if (this.mcampos.sucinicio) {
                this.jasper.parametros.csucursalope = this.mcampos.sucinicio;
                this.jasper.parametros.cagenciaope = this.mcampos.ageinicio;
            } else {
                this.jasper.parametros.csucursalope = 0;
                this.jasper.parametros.cagenciaope = 0;
            }
            if (this.mcampos.cusuario) {
                this.jasper.parametros.cusuariodep = this.mcampos.cusuario;
            } else {
                this.jasper.parametros.cusuariodep = '0';
            }
            if (this.mcampos.zonas) {
                this.jasper.parametros.zona = this.mcampos.zonas;
            } else {
                this.jasper.parametros.zona = '0';
            }
        } else {
            this.jasper.parametros.csucursalope = this.appService.dtoServicios.mradicacion.csucursal;
            this.jasper.parametros.cagenciaope = this.appService.dtoServicios.mradicacion.cagencia;
            if (this.tran === 326) {
                if (this.mcampos.cusuario) {
                    this.jasper.parametros.cusuariodep = this.mcampos.cusuario;
                } else {
                    this.jasper.parametros.cusuariodep = '0';
                }
                if (this.mcampos.zonas) {
                    this.jasper.parametros.zona = this.mcampos.zonas;
                } else {
                    this.jasper.parametros.zona = '0';
                }
            } else {
                this.jasper.parametros.cusuariodep = this.appService.dtoServicios.mradicacion.cusuario;
                if (this.mcampos.zonas) {
                    this.jasper.parametros.zona = this.mcampos.zonas;
                } else {
                    this.jasper.parametros.zona = '0';
                }
            }
        }
        this.jasper.parametros.finicio = this.fechaToInteger(this.mfiltros.finicio);
        this.jasper.parametros.ffin = this.fechaToInteger(this.mfiltros.ffin);
        this.jasper.generaReporteCore();
    }
}
