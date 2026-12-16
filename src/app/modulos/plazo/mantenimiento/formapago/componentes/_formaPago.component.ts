import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { LovOperacionVistaComponent } from '@cima/modulos/vista/lov/operacion/componentes/lov.operacionVista.component';
import { LovOperPlazoComponent } from '../../../lov/oper/componentes/lov.operPlazo.component';
import { BeneficiariosComponent } from './beneficiarios.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-forma-pago',
    templateUrl: '_formaPago.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent, LovOperacionVistaComponent]
})
export class FormaPagoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @Input()
    personasRelacion: BeneficiariosComponent;

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(LovOperacionVistaComponent, { static: false })
    private lovOperacionVista: LovOperacionVistaComponent;

    @ViewChild(LovOperPlazoComponent, { static: false })
    private lovOperacion: LovOperPlazoComponent;

    public lformapago: SelectItem[] = [];

    public ltipocuenta: SelectItem[] = [];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TplaOperacionFormaPago', 'FORMAPAGO', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);

        this.lformapago.push({ label: 'Efectivo', value: 'E' });
        this.lformapago.push({ label: 'Cheque', value: 'C' });
        this.lformapago.push({ label: 'Crédito a cuenta', value: 'CR' });

        this.ltipocuenta.push({ label: 'Operación Vista', value: 'V' });
        // no habilitar cuenta contable
        // this.ltipocuenta.push({ label: 'Cuenta Contable', value: 'C' });
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.pk = { coperacion: null };
        this.registro.pk.coperacion = this.mfiltros.pk_coperacion;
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

    // public consultarAnterior() {
    //     if (!this.validaFiltrosRequeridos()) {
    //         return;
    //     }
    //     super.consultarAnterior();
    // }

    // public consultarSiguiente() {
    //     if (!this.validaFiltrosRequeridos()) {
    //         return;
    //     }
    //     super.consultarSiguiente({baseurl: environment.ZIMA_CORE_API});
    // }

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
        this.lovOperacionVista.mfiltrosesp.cestatus = 'in (\'ACT\',\'INA\')';
        if (!this.estaVacio(this.mcampos.cpersona)) {
            this.lovOperacionVista.mfiltros.cpersona = this.mcampos.cpersona;
        } else {
            this.lovOperacionVista.propietarioaoperacionrequerido = false;
        }

        this.lovOperacionVista.consultar();
        this.lovOperacionVista.showDialog();
    }

    /**Retorno de lov de operacion de cartera. */
    fijarLovOperacionSelec(reg: any): void {
        this.registro.coperacionvista = reg.registro.coperacion;
    }

    /**Muestra lov de operaciones de cartera. */
    mostrarLovOperacionPlazo(): void {
        this.lovOperacion.mfiltrosigual.cestatus = 'VIG';
        this.lovOperacion.showDialogPersona();
    }

    /**Retorno de lov de operacion. */
    fijarLovOperacionPlazoSelec(reg: any): void {
        this.limpiarMensajes();
        // this.mcampos.coperacion = reg.registro.coperacion;
        // this.mcampos.cmoneda = reg.registro.cmoneda;
        this.consultar();
    }

    public ingresoFormaPago() {
        if (this.lregistros.length <= 0) {
            return false;
        }
        return true;
    }


}
