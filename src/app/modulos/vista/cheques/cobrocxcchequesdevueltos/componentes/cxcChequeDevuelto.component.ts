import { LovCxCChequesComponent } from './../../../lov/localescxc/componentes/lov.cxccheques.component';
import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-devolucion-locales',
    templateUrl: 'cxcChequeDevuelto.html',
    standalone: true,
    imports: [SharedModule, LovOperVistaComponent, LovCxCChequesComponent]
})
export class CxcChequeDevueltoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovOperVistaComponent, { static: false })
    lovOperacion: LovOperVistaComponent;

    @ViewChild(LovCxCChequesComponent, { static: false })
    private lovcheques: LovCxCChequesComponent;

    @ViewChild('monto', { static: false })
    public monto: ElementRef;

    public tvischeques: any = {};

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TcajLocalesCxc', 'COBROCXCCHEQUES', false, true);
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
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp);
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
        if (this.estaVacio(this.mcampos.mensaje)) {
            this.mostrarMensajeError('CHEQUE REQUERIDO');
            return;
        }
        this.rqMantenimiento.mensaje = this.mcampos.mensaje;
        this.rqMantenimiento.valorcheque = this.mcampos.valorcheque;
        this.rqMantenimiento.valorcuentacobrar = this.mcampos.valorcuentacobrar;
        this.rqMantenimiento.cuentaduenacheque = this.mcampos.cuentaduenacheque;
        this.rqMantenimiento.numerocheque = this.mcampos.numerocheque;

        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        super.grabar({ multiplecommit: false });
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1, true);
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
        this.rqMantenimiento.coperacion = resp.OPERACION.coperacionvista;
        this.enceraMcampos();
    }

    /**Muestra lov de operaciones */
    mostrarLovOperacionVista(): void {
        this.lovOperacion.showDialogPersona();
    }

    /**Retorno de lov de operaciones. */
    fijarLovOperacionVistaSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cmoneda = reg.registro.cmoneda;
            this.mcampos.coperacionvista = reg.registro.coperacion;
            this.mcampos.nmoneda = reg.registro.moneda;
            this.mcampos.ntipoprod = reg.registro.producto + ' - ' + reg.registro.tipoproducto;
            this.rqMantenimiento.coperacion = this.mcampos.coperacionvista;
            this.enceraMcampos();
        }
    }

    /**Muestra lov de cheques depositados de la operacion a la vista */
    mostrarLovCheques(): void {
        if (this.mcampos.coperacionvista === undefined) {
            this.mostrarMensajeInfo('SELECCIONE UNA OPERACIÓN A LA VISTA A DEVOLVER EL CHEQUE');
            return;
        }
        this.lovcheques.rqConsulta.mdatos.coperacion = this.mcampos.coperacionvista;
        this.lovcheques.showDialog();
        this.lovcheques.consultar();
    }

    fijarLovChequesSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.tvischeques = reg.registro;
            this.mcampos.cuentaduenacheque = this.tvischeques.cuentaduenacheque;
            this.mcampos.numerocheque = this.tvischeques.numerocheque;
            this.mcampos.valorcheque = this.tvischeques.valorcheque;
            this.mcampos.mensaje = this.tvischeques.mensaje;
            this.mcampos.valorcuentacobrar = this.tvischeques.valorcuentacobrar;
        }
    }

    enceraMcampos() {
        this.mcampos.cuentaduenacheque = null;
        this.mcampos.numerocheque = null;
        this.mcampos.valorcheque = null;
        this.mcampos.mensaje = null;
        this.mcampos.valorcuentacobrar = null;
    }

}
