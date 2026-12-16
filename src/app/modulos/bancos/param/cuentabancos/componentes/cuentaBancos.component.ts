import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovCuentasContablesComponent } from '../../../../contabilidad/lov/cuentascontables/componentes/lov.cuentasContables.component';
import { SelectItem } from 'primeng/api';
import { LovEmisorComponent } from '@cima/modulos/tesoreria/lov/emisor/componentes/lov.emisor.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-cta-bancos',
    templateUrl: 'cuentaBancos.html',
    standalone: true,
    imports: [SharedModule, LovCuentasContablesComponent, LovEmisorComponent],
})
export class CuentaBancosComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovCuentasContablesComponent, { static: false })
    private lovCuentas: LovCuentasContablesComponent;

    @ViewChild(LovEmisorComponent, { static: false })
    public lovEmisor: LovEmisorComponent;

    public lbancos: SelectItem[] = [{ label: '...', value: null }];

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];

    public lagenciastotal: any = [];

    public lagencias: SelectItem[] = [{ label: '...', value: null }];

    public cuentareportada: String;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TcajBancoCuentas', 'BANCOCTAS', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.optlock = 0;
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
        this.fijarListaAgencias(registro.csucursal);
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cbanco', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TcajBanco', 'nombre', 'nbanco', 'i.pk=t.pk.cbanco');
        consulta.addSubquery('TconCatalogo', 'nombre', 'ncuenta', 'i.pk.ccuenta=t.codigocontable');
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'nemisor', 'i.pk.cpersona in (select e.cpersona from TtesEmisor e where e.pk = t.cemisor)');
        consulta.cantidad = 20;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        for (const i in mantenimiento.ins) {
            this.cuentareportada = mantenimiento.ins[i].pk.numerocuenta;
            mantenimiento.ins[i].cuentareportada = this.cuentareportada;
        }
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }

    /**Muestra lov de operaciones a la vista para creditos a cuenta. */
    mostrarLovCuentaContable(): void {
        this.lovCuentas.mfiltros.movimiento = true;
        this.lovCuentas.consultar();
        this.lovCuentas.showDialog();
    }

    /**Retorno de lov de operacion de vista. */
    fijarLovCuentaContableSelec(reg: any): void {
        this.registro.codigocontable = reg.registro.pk.ccuenta;
        this.registro.mdatos.ncuenta = reg.registro.nombre;
    }

    /**Muestra lov de emisor */
    mostrarLovEmisor(): void {
        this.lovEmisor.showDialog();
        this.lovEmisor.consultar();
    }

    /**Retorno de lov de emisor. */
    fijarLoEmisorSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.cemisor = reg.registro.pk;
            this.registro.mdatos.nemisor = reg.registro.mdatos.nemisor
        }
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consRoles = super.crearConsulta('TcajBanco', 'Y', 't.nombre', {}, {});
        consRoles.cantidad = 500;
        this.addConsultaCatalogos('BANCOS', consRoles, this.lbancos, super.llenaListaCatalogo, 'pk');

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 50;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, this.llenarSucursales, 'pk.csucursal', this.componentehijo, false);

        const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
        consultaAgencia.cantidad = 500;
        this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);

        this.ejecutarConsultaCatalogos();
    }

    public llenarSucursales(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
        componente.llenaListaCatalogo(pLista, pListaResp, campopk, agregaRegistroVacio);
    }

    public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
        componente.lagenciastotal = pListaResp;
        if (componente.lsucursales.length > 1) {
            componente.registro.csucursal = componente.appService.dtoServicios.mradicacion.csucursal;
            componente.fijarListaAgencias(componente.registro.csucursal);
        }
    }

    public cambiarSucursal(event: any) {
        this.fijarListaAgencias(Number(event.value));
    }

    fijarListaAgencias(csucursal: any) {
        this.lagencias = [];
        for (const i in this.lagenciastotal) {
            if (this.lagenciastotal.hasOwnProperty(i)) {
                const reg: any = this.lagenciastotal[i];
                if (reg !== undefined && reg.pk.csucursal === Number(csucursal)) {
                    this.lagencias.push({ label: reg.nombre, value: reg.pk.cagencia });
                }
            }
        }
    }
}
