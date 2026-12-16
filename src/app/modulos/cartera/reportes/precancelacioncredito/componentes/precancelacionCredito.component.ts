import { SelectItem } from 'primeng/api';
import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '../../../../../util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { ImprimirComponent } from '@cima/util/componentes/imprimircaja/componentes/imprimir.component';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
@Component({
    selector: "app-precancelacion-debito",
    templateUrl: "precancelacionCredito.html",
    standalone: true,
    imports: [SharedModule, LovUsuariosComponent, ImprimirComponent, JasperModule],
})
export class PrecancelacionCreditoComponent extends BaseComponent implements OnInit, AfterViewInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    @ViewChild("precancelacion", { static: false })
    public jasper: JasperComponent;

    @ViewChild(LovUsuariosComponent, { static: false })
    private lovUsuarios: LovUsuariosComponent;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];
    public lfechas: SelectItem[] = [{ label: "...", value: null }];
    public lagencias: SelectItem[] = [{ label: '...', value: null }];
    public lSucursales2Original: SelectItem[] = [];
    public lagenciastotal: any = [];
    public lsucursales2: SelectItem[] = [];
    public mostrarReporte = false;
    public todasLasSucursales = true;
    public permitirTodo = false;
    public permitirAgencia = false;

    constructor(router: Router, appService: AppService) {
        super(
            router,
            appService,
            "ABSTRACT",
            "PRECANCELACIONCREDITOCUENTA",
            false
        );
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();

    }

    ngAfterViewInit() {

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
    // Inicia CONSULTA *********************

    consultar() { }
    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 50;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

        const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
        consultaAgencia.cantidad = 500;
        this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);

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

    validaFiltrosConsulta(): boolean {
        return true;
    }
    // Actualiza sucursal de inicio y fin.
    public actualizarTodasSucursales() {
        this.cambiarTodas();
    }

    mostrarLovUsuarios(): void {
        this.lovUsuarios.showDialog();
    }
    /**Retorno de lov de usuarios. */
    fijarLovUsuariosSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cusuario = reg.registro.mdatos.cusuario;
            this.mcampos.cpersona = reg.registro.mdatos.cpersona;
            this.mfiltros.cusuario = reg.registro.mdatos.cusuario;
            this.mfiltros.cpersona = reg.registro.mdatos.cpersona;
            this.mcampos.npersona = reg.registro.mdatos.npersona;
        }
    }
    cambiarTodas(): void {
        this.mcampos.sucinicio = null;
        this.lsucursales.forEach((a, i) => {
            if (Number(a.value) === Number(this.mcampos.sucinicio)) {
                this.lsucursales[i].label = 'TODAS';
                return;
            }
        }); while (this.lsucursales2.length > 0) {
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



    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) { }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.coperacion = this.mcampos.coperacion;
        super.grabar({ multiplecommit: false });
    }

    validaGrabar() {
        return this.validaFiltrosConsulta();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1, true);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        if (resp.cod == "OK") {
            this.mostrarReporte = true;
        }
    }

    public descargarReporte(): void {
        this.jasper.nombreReporteJasper = "7/creditosprecancelados.jasper";
        this.jasper.nombreArchivo = "PRECANCELACION_CREDITO";
        this.jasper.parametros.fdesde = this.fechaToInteger(this.mfiltros.finicio);
        this.jasper.parametros.fhasta = this.fechaToInteger(this.mfiltros.ffin);
        if (!this.todasLasSucursales) {

            if (this.mcampos.sucinicio != undefined && this.mcampos.sucinicio != null) {
                this.jasper.parametros.csucursalorigen = this.mcampos.sucinicio;
            }
            if (this.mcampos.ageinicio != undefined && this.mcampos.ageinicio != null) {
                this.jasper.parametros.cagenciaope = this.mcampos.ageinicio;
            }
            if (this.mcampos.cusuario != undefined && this.mcampos.cusuario != null) {
                this.jasper.parametros.cusuarioejecu = this.mcampos.cusuario;
            } else {
                this.jasper.parametros.cusuarioejecu = "0";
            }

        }
        else if (this.permitirAgencia) {

            this.jasper.parametros.cusuariocajero = 0;
            this.jasper.parametros.cusuarioejecu = 0;
            this.jasper.parametros.csucursalorigen = this.appService.dtoServicios.mradicacion.csucursal;
            this.jasper.parametros.nsucursalope = this.obtenerNombresucursal(this.appService.dtoServicios.mradicacion.csucursal);
            this.jasper.parametros.cagenciaope = this.appService.dtoServicios.mradicacion.cagencia;

        } else {
            if (this.mcampos.cusuario == undefined || this.mcampos.cusuario == null) {
                this.jasper.parametros.cusuarioejecu = "0";
            } else {
                this.jasper.parametros.cusuarioejecu = this.mcampos.cusuario;
            }

            if (this.mcampos.sucinicio != undefined && this.mcampos.sucinicio != null) {
                this.jasper.parametros.csucursalorigen = this.mcampos.sucinicio;
            }
            this.jasper.parametros.nsucursalope = this.obtenerNombresucursal(this.appService.dtoServicios.mradicacion.csucursal);
            this.jasper.parametros.cagenciaope = this.appService.dtoServicios.mradicacion.cagencia;
        }
        this.jasper.generaReporteCore();
    }
    private obtenerNombresucursal(csucursal: number): string {
        let nombresucursal = "";
        this.lsucursales.forEach(sucursal => {
            if (sucursal.value == csucursal) {
                nombresucursal = sucursal.label;
            }
        });
        return nombresucursal;
    }
}
