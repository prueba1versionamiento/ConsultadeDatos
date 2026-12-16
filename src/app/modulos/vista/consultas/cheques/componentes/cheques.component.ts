import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-cuentas-deb',
    templateUrl: 'cheques.html',
    standalone: true,
    imports: [SharedModule, LovOperVistaComponent]
})
export class ChequesComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovOperVistaComponent, { static: false })
    private lovOperacionVista: LovOperVistaComponent;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TvisCheque', 'CHEQUES', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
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
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.numero', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TvisChequeEstatus', 'nombre', 'nestado', 'i.pk=t.cestatus');
        this.filtroNumero(consulta);
        consulta.cantidad = 50;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
        this.mfiltros.pk_coperacion = this.mcampos.coperacion;
    }

    private filtroNumero(consulta: Consulta): boolean {
        if (this.estaVacio(this.mcampos.numeroini) && this.estaVacio(this.mcampos.numerofin)) {
            return true;
        }
        if (!this.estaVacio(this.mcampos.numeroini) && this.estaVacio(this.mcampos.numerofin)) {
            this.mcampos.numerofin = this.mcampos.numeroini;
        }
        if (!this.estaVacio(this.mcampos.numerofin) && this.estaVacio(this.mcampos.numeroini)) {
            this.mcampos.numeroini = this.mcampos.numerofin;
        }
        consulta.addFiltroCondicion('pk_numero', this.mcampos.numeroini, '>=');
        consulta.addFiltroCondicion('pk_numero', this.mcampos.numerofin, '<=');
        return true;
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

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }

    /**
     * La consulta se ejecuta en lov de operaciones vista.
     */
    public manejarDatosLovOperacionVista(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        this.mcampos.coperacion = resp.OPERACION.coperacionvista;
    }

    /**Muestra lov de operaciones de cartera. */
    mostrarLovOperacionVista(): void {
        this.lovOperacionVista.showDialogPersona();
    }

    /**Retorno de lov de operacion. */
    fijarLovOperacionVistaSelec(reg: any): void {
        this.limpiarMensajes();
        this.mcampos.coperacion = reg.registro.coperacion;
        this.mcampos.cmoneda = reg.registro.cmoneda;
    }

}
