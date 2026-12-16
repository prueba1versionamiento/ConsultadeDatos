import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovPersonasComponent } from '../../../../../../personas/lov/personas/componentes/lov.personas.component';
import { LovOperacionVistaComponent } from '../../../../../../vista/lov/operacion/componentes/lov.operacionVista.component';
import { LovCuentasContablesComponent } from '../../../../../../contabilidad/lov/cuentascontables/componentes/lov.cuentasContables.component';
import { PersonasRelacionComponent } from '../../personasrelacion/componentes/_personasRelacion.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-forma-pago',
    templateUrl: '_formaPago.html',
    standalone: true,
    imports: [SharedModule, LovOperacionVistaComponent, LovPersonasComponent, LovCuentasContablesComponent]
})
export class FormaPagoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @Input()
    personasRelacion: PersonasRelacionComponent;

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(LovOperacionVistaComponent, { static: false })
    private lovOperacionVista: LovOperacionVistaComponent;

    @ViewChild(LovCuentasContablesComponent, { static: false })
    private lovCuentas: LovCuentasContablesComponent;

    public lformapago: SelectItem[] = [];

    public ltipocuenta: SelectItem[] = [];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TplaSolicitudFormaPago', 'FORMAPAGO', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);

        this.lformapago.push({ label: 'Efectivo', value: 'E' });
        this.lformapago.push({ label: 'Cheque', value: 'C' });
        this.lformapago.push({ label: 'Crédito a cuenta', value: 'CR' });

        this.ltipocuenta.push({ label: 'Operación Vista', value: 'V' });
        // no habilitar cuenta contable.
        // this.ltipocuenta.push({ label: 'Cuenta Contable', value: 'C' });
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.pk.csolicitud = this.mfiltros.pk_csolicitud;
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
    }

    // Inicia CONSULTA *********************
    consultar() {

    }

    public consultarAnterior() {
        if (!this.validaFiltrosRequeridos()) {
            return;
        }
        super.consultarAnterior();
    }

    public consultarSiguiente() {
        if (!this.validaFiltrosRequeridos()) {
            return;
        }
        super.consultarSiguiente();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.cpersona', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona = t.cpersona');
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        if (resp.cod == 'OK') {
            if (!this.estaVacio(resp?.FORMAPAGO?.[0]?.coperacionvista)) {
                this.mcampos.cfpago = 'V';
            };
        }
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

    public agregaEfectivo() {
        this.registro.efectivo = true;
        this.registro.cheques = false;
        this.registro.credito = false;
    }

    public agregaCheque() {
        this.registro.efectivo = false;
        this.registro.cheques = true;
        this.registro.credito = false;
    }

    public agregaCredito() {
        this.registro.efectivo = false;
        this.registro.cheques = false;
        this.registro.credito = true;
        this.mcampos.cfpago = 'V';
    }

    /**Muestra lov de personas */
    mostrarLovPersona(): void {
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonaSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.cpersona = reg.registro.cpersona;
            this.registro.identificacion = reg.registro.identificacion;
            this.registro.beneficiario = reg.registro.nombre;
        }
    }

    /**Muestra lov de operaciones de cartera. */
    mostrarLovOperacionVista(): void {
        if (this.mcampos.cpersona === undefined) {
            this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
            return;
        }
        this.lovOperacionVista.rqConsulta.permitedebitoscreditos = '1';
        this.lovOperacionVista.mfiltrosesp.cestatus = 'in (\'ACT\',\'INA\')';
        this.lovOperacionVista.mfiltros.cpersona = this.mcampos.cpersona;

        this.llenarFiltroOpeVistaPersonas();

        if (!this.lovOperacionVista.consulto) {
            this.lovOperacionVista.consultar();
        }
        this.lovOperacionVista.showDialog();
    }

    /**Retorno de lov de operacion de cartera. */
    fijarLovOperacionSelec(reg: any): void {
        this.registro.coperacionvista = reg.registro.coperacion;
    }

    llenarFiltroOpeVistaPersonas() {
        //for lregistros de personasrelacion
        let codigospersonas = '';
        for (const i in this.personasRelacion.lregistros) {
            if (this.personasRelacion.lregistros.hasOwnProperty(i)) {
                const item: any = this.personasRelacion.lregistros[i];
                if (Number(i) == 0) {
                    codigospersonas = item.pk.cpersona;
                } else {
                    codigospersonas += ',' + item.pk.cpersona;
                }
            }
        }

        if (!this.estaVacio(codigospersonas)) {
            let personasfiltro = 'in (' + this.mcampos.cpersona + ',' + codigospersonas + ')';
            this.lovOperacionVista.mfiltrosesp.cpersona = personasfiltro;
        }
    }

    /**Muestra lov de operaciones a la vista para creditos a cuenta. */
    mostrarLovCuentaContable(): void {
        this.lovCuentas.mfiltros.movimiento = true;
        this.lovCuentas.showDialog(); // con true solo muestra cuentas de movimiento.
    }

    /**Retorno de lov de operacion de vista. */
    fijarLovCuentaContableSelec(reg: any): void {
        this.registro.ccuenta = reg.registro.pk.ccuenta;
    }

    public ingresoFormaPago() {
        if (this.lregistros.length <= 0) {
            return false;
        }
        return true;
    }
}
