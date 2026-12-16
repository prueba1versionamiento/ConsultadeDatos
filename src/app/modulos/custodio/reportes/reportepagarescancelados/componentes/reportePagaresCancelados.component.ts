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

@Component({
    selector: 'app-reportepagarescancelados',
    templateUrl: 'reportePagaresCancelados.html',
    standalone: true,
    imports: [SharedModule, JasperModule]
})
export class ReportePagaresCanceladosComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild('cartera', { static: false })
    public jasper: JasperComponent;

    @ViewChild('tarjeta', { static: false })
    public jaspertarjeta: JasperComponent;


    public lsucursales: SelectItem[] = [{ label: '...', value: null }];
    public lsucursales2: SelectItem[] = [];
    public lSucursalesOriginal: SelectItem[] = [];
    public lSucursales2Original: SelectItem[] = [];
    public lagenciastotal: any = [];
    public lagencias: SelectItem[] = [{ label: '...', value: null }];
    public todasLasSucursales = true;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'AUTOLIQUIDABLE', false, false);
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

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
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

    public descargarReporte(): void {
        if (this.tran === 501 && this.mod === 43) {
            this.jasper.nombreReporteJasper = '43/pagares_cancelados.jasper';
            this.jasper.nombreArchivo = 'PAGARES_CANCELADOS' + this.appService.dtoServicios.mradicacion.fcontable;
        } else if (this.tran === 502 && this.mod === 43) {
            this.jasper.nombreReporteJasper = '43/hipotecarioprendariocancelados.jasper';
            this.jasper.nombreArchivo = 'HIPOTECARIO_PRENDARIO_CANCELADO' + this.appService.dtoServicios.mradicacion.fcontable;
        } else if (this.tran === 503 && this.mod === 43) {
            this.todasLasSucursales = false;
            this.mcampos.sucinicio = this.appService.dtoServicios.mradicacion.csucursal;
            this.mcampos.ageinicio = this.appService.dtoServicios.mradicacion.cagencia;
            this.jasper.nombreReporteJasper = '43/pagares_cancelados_sucursal.jasper';
            this.jasper.nombreArchivo = 'PAGARES_CANCELADOS' + this.appService.dtoServicios.mradicacion.fcontable;
        } else if (this.tran === 504 && this.mod === 43) {
            this.todasLasSucursales = false;
            this.mcampos.sucinicio = this.appService.dtoServicios.mradicacion.csucursal;
            this.mcampos.ageinicio = this.appService.dtoServicios.mradicacion.cagencia;
            this.jasper.nombreReporteJasper = '43/inventarios_pagares_proceso_judicial.jasper';
            this.jasper.nombreArchivo = 'PAGARES_CANCELADOS_PROCESO_JUDICIAL' + this.appService.dtoServicios.mradicacion.fcontable;
            this.jasper.parametros.cusuarioope = this.appService.dtoServicios.mradicacion.cusuario;
        }

        // Agregar parametros

        if (this.todasLasSucursales) {
            this.jasper.parametros.csucursalope = 0;
            this.jasper.parametros.cagenciaope = 0;
        } else {
            this.jasper.parametros.csucursalope = this.mcampos.sucinicio;
            this.jasper.parametros.cagenciaope = this.mcampos.ageinicio;
        }

        this.jasper.parametros.finicio = this.fechaToInteger(this.mfiltros.finicio);
        this.jasper.parametros.ffin = this.fechaToInteger(this.mfiltros.ffin);

        this.jasper.generaReporteCore();
    }


    public descargarReporteTarjetas(): void {
        this.jaspertarjeta.nombreReporteJasper = '43/tarjetas_cancelados.jasper';
        this.jaspertarjeta.nombreArchivo = 'TARJETAS_CANCELADOS_' + this.appService.dtoServicios.mradicacion.fcontable;

        // Agregar parametros

        if (this.todasLasSucursales) {
            this.jaspertarjeta.parametros.csucursalope = 0;
            this.jaspertarjeta.parametros.cagenciaope = 0;
        } else {
            this.jaspertarjeta.parametros.csucursalope = this.mcampos.sucinicio;
            this.jaspertarjeta.parametros.cagenciaope = this.mcampos.ageinicio;
        }

        this.jaspertarjeta.parametros.finicio = this.fechaToInteger(this.mfiltros.finicio);
        this.jaspertarjeta.parametros.ffin = this.fechaToInteger(this.mfiltros.ffin);

        this.jaspertarjeta.generaReporteCore();
    }
}
