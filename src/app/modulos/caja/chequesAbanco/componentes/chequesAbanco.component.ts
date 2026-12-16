import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-envio-cheque-bancos',
    templateUrl: 'chequesAbanco.html',
    standalone: true,
    imports: [SharedModule, LovOperVistaComponent]
})
export class EnvioChequeBancosComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovOperVistaComponent, { static: false })
    private lovOperacionVista: LovOperVistaComponent;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRCT', 'ABSTRACT', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
        this.mostrarLovOperacionVista();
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
    }

    private fijarFiltrosConsulta() {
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
        if (this.estaVacio(this.rqMantenimiento.monto)) {
            this.mostrarMensajeError('INGRESE MONTO DE CHEQUES A DEPOSITAR');
            return;
        }
        if (this.estaVacio(this.rqMantenimiento.coperacion)) {
            this.mostrarMensajeError('BANCO A DEPOSITAR REQUERIDO');
            return;
        }
        if (this.estaVacio(this.rqMantenimiento.documento)) {
            this.mostrarMensajeError('DOCUMENTO REQUERIDO');
            return;
        }
        this.lmantenimiento = []; // Encerar Mantenimiento

        // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
        super.grabar({ multiplecommit: false });
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }

    /**Muestra lov de operaciones a la vista para creditos a cuenta. */
    mostrarLovOperacionVista(): void {
        this.lovOperacionVista.mfiltros.cestatus = 'ACT';
        this.lovOperacionVista.mfiltros.cproducto = 2;
        this.lovOperacionVista.mfiltros.cpersona = 0; // Cero, es la institucion financiera.
        this.lovOperacionVista.buscarporcuenta = false;
        this.lovOperacionVista.consultar();
        this.lovOperacionVista.showDialog();
    }

    /**Retorno de lov de operacion de vista. */
    fijarLovOperacionVistaSelec(reg: any): void {
        this.rqMantenimiento.cmoneda = reg.registro.cmoneda;
        this.rqMantenimiento.coperacion = reg.registro.coperacion;
        this.mcampos.nombre = reg.registro.nombre;
    }


}
