import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovCuentasContablesComponent } from '../../../../contabilidad/lov/cuentascontables/componentes/lov.cuentasContables.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';

import { LSucursales } from '../../lSucursales';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-cancelacion-cartera',
    templateUrl: 'cancelacionCartera.html',
    standalone: true,
    imports: [SharedModule, JasperModule],
})
export class CancelacionCarteraComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovCuentasContablesComponent, { static: false })
    private lovcuentasContables: LovCuentasContablesComponent;

    @ViewChild('repagrupado', { static: false })
    public repagrupado: JasperComponent;

    @ViewChild('repsinagrupar', { static: false })
    public repsinagrupar: JasperComponent;

    private lSuc: LSucursales;

    mostrarSucursalporJefeCredito: boolean = false;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];
    public lsucursales2: SelectItem[] = [];
    public lagenciastotal: any = [];
    public lagencias: SelectItem[] = [{ label: '...', value: null }];
    private lovcuentainicio = true;
    public todasLasSucursales = true;
    public todasLasCuentas = true;

    transaccionInicializada!: number;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'CANCELACIONCARTERA', false, false);
        this.componentehijo = this;
        this.lSuc = new LSucursales(this.lsucursales, this.lsucursales2);
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.mostrarSucursalporJefeCredito = this.tran == 900 || this.tran == 901 ? true : false;
        this.transaccionInicializada = this.tran;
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
        this.rqConsulta.CODIGOCONSULTA = 'RANGOS-CONTABILIDAD';
        super.consultar();
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.mcampos.resp = resp;
        this.mcampos.sucinicio = resp.sucinicio;
        this.mcampos.sucfin = resp.sucfin;
        this.mcampos.ageinicio = resp.ageinicio;
        this.mcampos.agefin = resp.agefin;
        this.mcampos.cuentainicio = resp.cuentainicio;
        this.mcampos.cuentafin = resp.cuentafin;

        this.lSuc.ordenar();
        this.lSuc.llenarSucursales2();
        this.lSuc.cambiarTodas(this.mcampos.sucinicio, this.mcampos.sucfin);
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        // No tiene grabar.
    }

    // Actualiza sucursal de inicio y fin.
    public actualizarTodasSucursales() {
        if (this.todasLasSucursales) {
            this.mcampos.sucinicio = this.mcampos.resp.sucinicio;
            this.mcampos.sucfin = this.mcampos.resp.sucfin;

            this.lSuc.cambiarTodas(this.mcampos.sucinicio, this.mcampos.sucfin);
        }
    }

    public actualizarTodasCuentas() {
        if (this.todasLasCuentas) {
            this.mcampos.cuentainicio = this.mcampos.resp.cuentainicio;
            this.mcampos.cuentafin = this.mcampos.resp.cuentafin;
        }
    }

    // Valida si la sucursal inicio y sucursal fin son iguales.
    public isMismaSucursal(): boolean {
        if (this.mcampos.sucinicio === this.mcampos.sucfin) {
            return true;
        }
        return false;
    }

    /**Muestra lov de cuentas contables */
    public mostrarlovcuentasContablesIni(): void {
        this.lovcuentainicio = true;
        this.lovcuentasContables.mfiltros.movimiento = true;
        this.lovcuentasContables.showDialog();
    }

    /**Muestra lov de cuentas contables */
    public mostrarlovcuentasContablesFin(): void {
        this.lovcuentainicio = false;
        this.lovcuentasContables.mfiltros.movimiento = true;
        this.lovcuentasContables.showDialog();
    }

    /**Retorno de lov de cuentas contables. */
    public fijarLovCuentasContableSelec(reg: any): void {
        if (reg.registro !== undefined) {
            if (this.lovcuentainicio) {
                this.mcampos.cuentainicio = reg.registro.pk.ccuenta;
            } else {
                this.mcampos.cuentafin = reg.registro.pk.ccuenta;
            }

        }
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

    fijarListaAgencias(csucursal: any) {

        this.lSuc.hasta(this.mcampos.sucinicio);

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

    descargarReporteAgrupado(): void {
        this.repagrupado.nombreReporteJasper = '7/cancelacion.jasper';
        this.repagrupado.nombreArchivo = 'CANCELACION-CARTERA';



        // if (this.mcampos.sucinicio !== this.mcampos.sucfin) {

        //     if (this.transaccionInicializada == 901) {
        //         this.repagrupado.parametros.agenciainicio = this.mcampos.ageinicio;
        //         this.repagrupado.parametros.agenciafin = this.mcampos.agefin;
        //     } else {
        //         this.repagrupado.parametros.agenciainicio = this.mcampos.resp.sucinicio;
        //         this.repagrupado.parametros.agenciafin = this.mcampos.resp.sucfin;
        //     }

        // } else {
        //     this.repagrupado.parametros.agenciainicio = this.mcampos.ageinicio;
        //     this.repagrupado.parametros.agenciafin = this.mcampos.agefin;
        // }

        if (this.transaccionInicializada == 901 || this.transaccionInicializada == 900) {
            this.repagrupado.parametros.sucursalinicio = this.appService.dtoServicios.mradicacion.csucursal;
            this.repagrupado.parametros.sucursalfin = this.appService.dtoServicios.mradicacion.csucursal;

            this.repagrupado.parametros.agenciainicio = this.appService.dtoServicios.mradicacion.cagencia;
            this.repagrupado.parametros.agenciafin = this.appService.dtoServicios.mradicacion.cagencia;

        } else {
            // Agregar parametros
            this.repagrupado.parametros.sucursalinicio = this.mcampos.sucinicio;
            this.repagrupado.parametros.sucursalfin = this.mcampos.sucfin;

            if (this.mcampos.sucinicio !== this.mcampos.sucfin) {
                this.repagrupado.parametros.agenciainicio = this.mcampos.resp.sucinicio;
                this.repagrupado.parametros.agenciafin = this.mcampos.resp.sucfin;

            } else {
                this.repagrupado.parametros.agenciainicio = this.mcampos.ageinicio;
                this.repagrupado.parametros.agenciafin = this.mcampos.agefin;
            }

        }

        if (this.transaccionInicializada == 900) {
            this.repagrupado.parametros.cusuarioejecutivo = Number(this.appService.dtoServicios.mradicacion.cusuario);
        } else if (this.transaccionInicializada == 601 || this.transaccionInicializada == 901) {
            this.repagrupado.parametros.cusuarioejecutivo = 0;
        }

        this.repagrupado.parametros.fdesde = super.fechaToInteger(this.mcampos.fdesde);
        this.repagrupado.parametros.fhasta = super.fechaToInteger(this.mcampos.fhasta);

        this.repagrupado.generaReporteCore();
    }

    descargarReporteSinAgrupar(): void {
        this.repsinagrupar.nombreReporteJasper = '7/cancelacion_sinagrupar.jasper';
        this.repsinagrupar.nombreArchivo = 'CANCELACION-CARTERA';

        if (this.transaccionInicializada == 901 || this.transaccionInicializada == 900) {
            this.repsinagrupar.parametros.sucursalinicio = this.appService.dtoServicios.mradicacion.csucursal;
            this.repsinagrupar.parametros.sucursalfin = this.appService.dtoServicios.mradicacion.csucursal;

            this.repsinagrupar.parametros.agenciainicio = this.appService.dtoServicios.mradicacion.cagencia;
            this.repsinagrupar.parametros.agenciafin = this.appService.dtoServicios.mradicacion.cagencia;

        } else {
            // Agregar parametros
            this.repsinagrupar.parametros.sucursalinicio = this.mcampos.sucinicio;
            this.repsinagrupar.parametros.sucursalfin = this.mcampos.sucfin;

            if (this.mcampos.sucinicio !== this.mcampos.sucfin) {
                this.repsinagrupar.parametros.agenciainicio = this.mcampos.resp.sucinicio;
                this.repsinagrupar.parametros.agenciafin = this.mcampos.resp.sucfin;

            } else {
                this.repsinagrupar.parametros.agenciainicio = this.mcampos.ageinicio;
                this.repsinagrupar.parametros.agenciafin = this.mcampos.agefin;
            }

        }

        if (this.transaccionInicializada == 900) {
            this.repsinagrupar.parametros.cusuarioejecutivo = Number(this.appService.dtoServicios.mradicacion.cusuario);
        } else if (this.transaccionInicializada == 601 || this.transaccionInicializada == 901) {
            this.repsinagrupar.parametros.cusuarioejecutivo = 0;
        }

        this.repsinagrupar.parametros.fdesde = super.fechaToInteger(this.mcampos.fdesde);
        this.repsinagrupar.parametros.fhasta = super.fechaToInteger(this.mcampos.fhasta);

        this.repsinagrupar.generaReporteCore();
    }


    estadoTodas(): void {
        this.lSuc.estadoTodas(this.mcampos.sucinicio, this.mcampos.sucfin);
    }
}
