import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovCuentasContablesComponent } from '../../../../lov/cuentascontables/componentes/lov.cuentasContables.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-detalle',
    templateUrl: '_detalle.html',
    standalone: true,
    imports: [SharedModule, LovCuentasContablesComponent]
})
export class DetalleComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;


    @ViewChild(LovCuentasContablesComponent, { static: false })
    private lovcuentasContables: LovCuentasContablesComponent;

    @ViewChild('monto', { static: false }) monto: ElementRef;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];

    public lagenciastotal: any = [];

    public lagencias: SelectItem[] = [{ label: '...', value: null }];

    public lregplantilla: any = [];

    public sumadeb: any;

    public sumacred: any;

    public dif: any;

    public esCrear = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TconComprobanteDetalle', 'DETALLE', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.mcampos.nsucursal = this.appService.dtoServicios.mradicacion.nsucursal;
        this.mcampos.nagencia = this.appService.dtoServicios.mradicacion.nagencia;
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.registro.debito = true;

        this.fijarListaAgencias(this.registro.csucursal);
    }

    actualizar() {
        if (this.registro.debito === '1') {
            this.registro.debito = true;
        }
        if (this.registro.debito === '0') {
            this.registro.debito = false;
        }
        super.actualizar();
        this.sumaDebitosCreditos();
        this.registro.mdatos.nsucursaltransf = null;
        if (!this.estaVacio(this.registro.csucursaltransf)) {
            this.registro.mdatos.nsucursaltransf = this.obtenerEtiqueta(this.registro.csucursaltransf, this.lsucursales);
        }

    }


    eliminar() {
        super.eliminar();
        this.sumaDebitosCreditos();
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
        this.fijarListaAgencias(registro.csucursaltransf);
        if (this.estaVacio(registro.monto)) {
            setTimeout(() => {
                this.monto.nativeElement.focus();
            }, 100);
        }
    }

    // Inicia CONSULTA *********************
    consultar() {
    }

    public crearDtoConsulta() {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.secuencia', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TconCatalogo', 'nombre', 'ncuenta', 'i.pk.ccuenta = t.ccuenta and i.pk.ccompania = t.pk.ccompania');
        consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursaltransf', 'i.pk.csucursal = t.csucursaltransf and i.pk.ccompania = t.pk.ccompania');
        consulta.cantidad = 3000;
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
        //  this.mfiltros.activo = 0;
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        this.sumaDebitosCreditos();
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
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any, dtoext = null) {
        super.postCommitEntityBean(resp, dtoext);
    }

    /**Retorno de lov de concepto contables. */
    fijarLovConceptoContablesSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.nombre = reg.registro.nombre;

        }
    }

    crearNuevoRegistro() {
        this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        super.crearnuevoRegistro();

    }


    /**Muestra lov de cuentas contables */
    mostrarlovcuentasContables(esCrear = false): void {
        this.esCrear = esCrear;
        this.lovcuentasContables.mfiltros.movimiento = true;
        this.lovcuentasContables.mfiltros.activo = true;
        this.lovcuentasContables.showDialog();
    }

    /**Retorno de lov de cuentas contables. */
    fijarLovCuentasContablesSelec(reg: any): void {
        if (this.esCrear) {
            this.crearNuevo();
        }
        if (reg.registro !== undefined) {
            this.registro.mdatos.ncuenta = reg.registro.nombre;
            this.registro.ccuenta = reg.registro.pk.ccuenta;
            this.registro.cmoneda = reg.registro.cmoneda;
            if (!this.registro.ccuenta.startsWith('1908') && !this.registro.ccuenta.startsWith('2908')) {
                this.registro.csucursaltransf = null;
                this.registro.cagenciatransf = null;
            }
            setTimeout(() => {
                this.monto.nativeElement.focus();
            }, 100);
        }
    }

    sumaDebitosCreditos() {
        this.sumadeb = 0;
        this.sumacred = 0;
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                const item = this.lregistros[i];
                const monto = this.estaVacio(item.monto) ? 0 : item.monto;
                if (item.debito != null && item.debito) {
                    this.sumadeb = this.sumadeb + monto;
                } else {
                    this.sumacred = this.sumacred + monto;
                }
            }
        }
        this.dif = this.sumacred - this.sumadeb;

        this.sumadeb = this.sumadeb.toFixed(2);
        this.sumacred = this.sumacred.toFixed(2);
        this.dif = this.dif.toFixed(2);
    }

    fijarListaAgencias(csucursal: any, enceraagencia = false) {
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
        if (enceraagencia) {
            this.registro.cagenciatransf = 1;
        }
    }

    public esTransferenciaInterna(): boolean {
        if (this.estaVacio(this.registro.ccuenta)) {
            return false;
        }
        if (this.registro.ccuenta.startsWith('1908') || this.registro.ccuenta.startsWith('2908')) {
            return true;
        }
        return false;
    }


}
