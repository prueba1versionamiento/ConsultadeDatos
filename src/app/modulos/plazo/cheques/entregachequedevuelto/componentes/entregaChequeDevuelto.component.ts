import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovChequesComponent } from '@cima/modulos/vista/lov/cheques/componentes/lov.cheques.component';
import { LovOperPlazoComponent } from '@cima/modulos/plazo/lov/oper/componentes/lov.operPlazo.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
    selector: 'app-entrega-cheque',
    templateUrl: 'entregaChequeDevuelto.html',
    standalone: true,
    imports: [SharedModule, LovOperPlazoComponent, LovChequesComponent]
})
export class EntregaChequeDevueltoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    // @ViewChild(LovOperVistaComponent, { static: false })
    // lovOperacion: LovOperVistaComponent;

    @ViewChild(LovOperPlazoComponent, { static: false })
    private lovOperacion: LovOperPlazoComponent;

    @ViewChild(LovChequesComponent, { static: false })
    private lovcheques: LovChequesComponent;

    public tvischeques: any = {};

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TcajLocales', 'CHEQUESDEV', false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        // this.consultar();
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
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.nombre', this.mfiltros, this.mfiltrosesp);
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
        if (this.estaVacio(this.rqMantenimiento.coperacion === undefined)) {
            this.mostrarMensajeError('NÚMERO DE OPERACIÓN REQUERIDA');
            return;
        }
        if (this.estaVacio(this.mcampos.cuentaduenacheque)) {
            this.mostrarMensajeError('CHEQUE REQUERIDO');
            return;
        }
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        this.rqMantenimiento.LCHEQUES = this.obtenerCodigosCheques();
        super.grabar({ multiplecommit: false });
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    validaGrabar() {
        if (this.formFiltros.valid) {
            return super.validaGrabar();
        } else {
            this.mostrarMensajeError('CAMPOS REQUERIDOS');
            return false;
        }
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }

    obtenerCodigosCheques() {
        const lcheques = [];
        const aux: any = {};
        aux.coperacion = this.tvischeques.pk.coperacion;
        aux.mensaje = this.tvischeques.pk.mensaje;
        aux.secuencia = this.tvischeques.pk.secuencia;
        lcheques.push(aux);
        return lcheques;
    }

    public manejarDatosLovOperacionPlazo(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        this.mcampos.coperacion = resp.OPERACION[0].coperacion;
        this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
    }


    /**
     * La consulta se ejecuta en lov de operaciones vista.
     */
    public manejarDatosLovOperacionVista(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        this.mcampos.coperacionvista = resp.OPERACION.coperacionvista;
        this.mcampos.nombre = resp.OPERACION.n_persona;
        this.mcampos.cpersona = resp.OPERACION.cpersona;
        this.mcampos.identificacion = resp.OPERACION.identificacion;
        this.mcampos.cmoneda = resp.OPERACION.cmoneda;
        this.mcampos.ntipoprod = resp.OPERACION.ntipoprod;

        this.rqMantenimiento.cmoneda = resp.OPERACION.cmoneda;
        this.rqMantenimiento.coperacion = resp.OPERACION.coperacionvista;
        this.enceraMcampos();
    }

    /**Muestra lov de operaciones de cartera. */
    mostrarLovOperacionPlazo(): void {
        this.lovOperacion.showDialogPersona();
    }


    /**Retorno de lov de operacion. */
    fijarLovOperacionPlazoSelec(reg: any): void {
        this.limpiarMensajes();
        this.mcampos.coperacion = reg.registro.coperacion;
        this.mcampos.cmoneda = reg.registro.cmoneda;
        this.mcampos.nmoneda = reg.registro.moneda;
        this.rqMantenimiento.cmoneda = this.mcampos.cmoneda;
        this.rqMantenimiento.coperacion = this.mcampos.coperacion;
        this.enceraMcampos();
    }

    /**Muestra lov de cheques depositados de la operacion a la vista */
    mostrarLovCheques(): void {
        if (this.mcampos.coperacion === undefined) {
            this.mostrarMensajeInfo('SELECCIONE UNA OPERACIÓN A LA VISTA A DEVOLVER EL CHEQUE');
            return;
        }
        this.lovcheques.mfiltrosigual.pk_coperacion = this.mcampos.coperacion;
        this.lovcheques.mfiltrosesp.fentregacleinte = 'is null';
        this.lovcheques.showDialog();
        this.lovcheques.consultar();
    }

    fijarLovChequesSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.tvischeques = reg.registro;
            this.mcampos.cuentaduenacheque = this.tvischeques.cuentaduenacheque;
            this.mcampos.numerocheque = this.tvischeques.numerocheque;
            this.mcampos.valorcheque = this.tvischeques.valorcheque;
        }
    }
    enceraMcampos() {
        this.mcampos.cuentaduenacheque = null;
        this.mcampos.numerocheque = null;
        this.mcampos.valorcheque = null;
    }

}
