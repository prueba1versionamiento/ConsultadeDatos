import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { DesembolsoCajaFitComponent } from './_desembolsoCajaFit.component';
import { LovOperCarteraComponent } from '@cima/modulos/cartera/lov/oper/componentes/lov.operCartera.component';
import { LovCuentasFitComponent } from '../../daquilema/lov/cuentasfit/componentes/lov.cuentasFit.component';
import { SharedModule } from '@cima/util/shared/shared.module';



@Component({
    selector: 'app-desembolso-fit',
    templateUrl: 'desembolsoCarteraFit.html',
    standalone: true,
    imports: [SharedModule, LovOperCarteraComponent,
        LovCuentasFitComponent, DesembolsoCajaFitComponent],
})
export class DesembolsoCarteraFitComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovOperCarteraComponent, { static: false })
    private lovOperacion: LovOperCarteraComponent;

    @ViewChild(LovCuentasFitComponent, { static: false })
    private lovCuentasAhorro: LovCuentasFitComponent;

    @ViewChild(DesembolsoCajaFitComponent, { static: true })
    public desembolsoCaja: DesembolsoCajaFitComponent;

    // Diferencia entre el monto a desembolsar y el desglose de desembolso.
    private diferencia = 0;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'SALDODESEMBOLSO', false, true);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros);
    }



    // Inicia CONSULTA *********************
    consultar() {
        if (!this.validaOperacion()) {
            return;
        }
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta() {
        this.rqConsulta.CODIGOCONSULTA = 'DATOSDESEMBOLSO';
        this.rqConsulta.coperacion = this.mcampos.coperacion;
        const consultaCaja = this.desembolsoCaja.crearDtoConsulta(this.mcampos.coperacion);
        this.addConsultaPorAlias('OPERDEBITOS', consultaCaja);
        /* const consultaCuenta = this.desembolsoCuenta.crearDtoConsulta(this.mcampos.coperacion);
        this.addConsultaPorAlias('CUENTAS', consultaCuenta); */
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.desembolsoCaja.postQuery(resp);
        //this.desembolsoCuenta.postQuery(resp);
        this.manejaRespuestaDatosOperacion(resp);
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        if (!this.validaOperacion()) {
            return;
        }
        if (this.mcampos.montodesembolsar != 0 && (this.mcampos.ccuenta === undefined || this.mcampos.ccuenta === null)) {
            super.mostrarMensajeError('NÚMERO DE CUENTA A DESEMBOLSAR REQUERIDA');
            return;
        }
        this.rqMantenimiento.coperacion = this.mcampos.coperacion;
        this.rqMantenimiento.montodesembolsar = this.mcampos.montodesembolsar;
        this.rqMantenimiento.ccuenta = this.mcampos.ccuenta;
        //---super.addMantenimientoPorAlias(this.desembolsoCaja.alias, this.desembolsoCaja.getMantenimiento(1));
        //super.addMantenimientoPorAlias(this.desembolsoCuenta.alias, this.desembolsoCuenta.getMantenimiento(2));
        super.grabar({ multiplecommit: false });
    }

    public crearDtoMantenimiento() {
        // No existe para el padre
    }

    public postCommit(resp: any) {
        // this.datosComponent.postCommitEntityBean(resp, this.getDtoMantenimiento(this.datosComponent.alias));
        this.mcampos.csolicitud = resp.csolicitud;
    }

    /**
     * La consulta se ejecuta en lov de operaciones vista.
     */
    public manejarDatosLovOperacionCartera(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        this.mcampos.cpersona = resp.OPERACION[0].cpersona;
        this.mcampos.coperacion = resp.OPERACION[0].coperacion;
        this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
        //this.desembolsoCuenta.mcampos.cpersona = this.mcampos.cpersona;
        this.consultar();
    }
    /**Muestra lov de operaciones de cartera. */
    mostrarLovOperacionCartera(): void {
        this.lovOperacion.mfiltros.cestatus = 'APR';
        this.lovOperacion.showDialogPersona();
    }

    /**Retorno de lov de operacion de cartera. */
    fijarLovOperacionCarteraSelec(reg: any): void {
        this.mcampos.cpersona = reg.registro.mcampos.cpersona;
        this.mcampos.coperacion = reg.registro.coperacion;
        this.mcampos.cmoneda = reg.registro.cmoneda;
        //this.desembolsoCuenta.mcampos.cpersona = this.mcampos.cpersona;
        this.consultar();
        this.mostrarLovCuentas();
    }

    fijarLovCuentasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.ccuenta = reg.registro.ccuenta;
            /*this.registro.cpersona = reg.registro.cpersona;
            this.registro.identificacion = reg.registro.identificacion;
            this.registro.beneficiario = reg.registro.nombre;*/
        }
    }

    private validaOperacion(): boolean {
        if (this.mcampos.coperacion === undefined || this.mcampos.coperacion === null) {
            super.mostrarMensajeError('NÚMERO DE OPERACIÓN A DESEMBOLSAR REQUERIDA');
            return false;
        }

        return true;
    }

    manejaRespuestaDatosOperacion(resp: any) {
        const msgs = [];
        if (resp.cod === 'OK') {
            const msaldo = resp.SALDODESEMBOLSO[0];
            this.mcampos.montodesembolsar = msaldo.montodesembolsar;
            this.mcampos.descuento = msaldo.descuento;
            this.mcampos.gastosFinanciados = msaldo.gastosFinanciados;
            this.mcampos.monto = msaldo.monto;
            this.mcampos.arreglopagos = msaldo.arreglopagos;

            const moperacion = resp.OPERACION[0];
            this.mcampos.cpersona = moperacion.cpersona;
            this.mcampos.npersona = moperacion.n_persona;
            this.mcampos.cmoneda = moperacion.cmoneda;
            this.mcampos.cmoneda = moperacion.n_moneda;
            this.mcampos.cpersona = moperacion.cpersona;
        }
        this.lconsulta = [];
    }

    /**Muestra lov de cuentas */
    mostrarLovCuentas(): void {
        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeError('PERSONA REQUERIDA');
            return;
        }
        this.lovCuentasAhorro.mcampos.cpersona = this.mcampos.cpersona;
        this.lovCuentasAhorro.consultar();
        this.lovCuentasAhorro.showDialog();
    }

    calculaDiferencia() {
        this.diferencia = this.mcampos.montodesembolsar - this.desembolsoCaja.caja;
        return this.diferencia;
    }
}
