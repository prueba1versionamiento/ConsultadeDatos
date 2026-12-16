import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovOperCarteraComponent } from '@cima/modulos/cartera/lov/oper/componentes/lov.operCartera.component';
import { ReturnStatement } from '@angular/compiler';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-condacion',
    templateUrl: 'condonacion.html',
    standalone: true,
    imports: [SharedModule, LovOperCarteraComponent],
})
export class CondonacionComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovOperCarteraComponent, { static: false })
    private lovOperacion: LovOperCarteraComponent;

    public condonartodos = false;
    public totalrubros = 0;
    public totalcondonado = 0;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'CONDONACION', false, false);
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
        this.limpiarMensajes();
        if (!this.estaVacio(this.registro.condonado) && this.registro.condonado > this.registro.pendiente) {
            this.mostrarMensajeError('VALOR CONDONADO NO PUEDE SER MAYOR AL VALOR DE LA MORA');
            return;
        }
        super.actualizar();
        this.sumar();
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
        this.fijarFiltrosConsulta();
        this.rqConsulta.coperacion = this.mfiltros.coperacion;
        this.rqConsulta.mdatos.CODIGOCONSULTA = 'SALDOCONDONACION';
        super.consultar();
    }

    private fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        if (resp.cod !== 'OK') {
            return;
        }
        this.lregistros = resp.MSALDOS;
        this.sumar();
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        if (this.estaVacio(this.rqMantenimiento.mdatos.comentario)) {
            this.mostrarMensajeError('COMENTARIO DE CONDONACIÓN REQUERIDO');
            return;
        }
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        this.rqMantenimiento.coperacion = this.mfiltros.coperacion;
        this.rqMantenimiento.monto = this.totalcondonado;
        this.rqMantenimiento['LCONDONAR'] = this.obtenerRegistros();
        this.rqMantenimiento.porcentajecondonacion = this.mcampos.porcentaje;
        super.grabar({ multiplecommit: false });
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }

    obtenerRegistros() {
        const lcondonar = [];
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                const item = this.lregistros[i];
                if (!this.estaVacio(item.condonado) && item.condonado > 0 && item.condonar) {
                    lcondonar.push(item);
                }
            }
        }
        return lcondonar;
    }

    /**
     * La consulta se ejecuta en lov de operaciones vista.
     */
    public manejarDatosLovOperacionCartera(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        this.mcampos.cpersona = resp.OPERACION[0].cpersona;
        this.mcampos.identificacion = resp.OPERACION[0].identificacion;
        this.mcampos.tipoidentificacion = resp.OPERACION[0].tipoidentificacion;
        this.mcampos.npersona = resp.OPERACION[0].n_persona;
        this.mcampos.coperacion = resp.OPERACION[0].coperacion;
        this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
        this.mfiltros.coperacion = this.mcampos.coperacion;
        this.consultar();
    }


    /**Muestra lov de operaciones de cartera. */
    mostrarLovOperacionCartera(): void {
        this.lovOperacion.mfiltrosesp.cestatus = 'in (\'VIG\',\'VEN\',\'CAS\')';
        this.lovOperacion.showDialogPersona();
    }

    /**Retorno de lov de operacion. */
    fijarLovOperacionCarteraSelec(reg: any): void {
        this.limpiarMensajes();
        this.mfiltros.coperacion = reg.registro.coperacion;
        this.mcampos.cmoneda = reg.registro.cmoneda;
        this.consultar();
    }

    public calcularPorcentaje() {
        if (this.estaVacio(this.mcampos.porcentaje)) {
            this.mostrarMensajeError('PORCENTAJE DE CONDONACIÓN REQUERIDO');
            return;
        }
        if (this.mcampos.porcentaje > 100) {
            this.mostrarMensajeError('PORCENTAJE TIENE QUE SER MENOR O IGUAL A 100');
            return;
        }
        if (this.mcampos.porcentaje < 0.01) {
            this.mostrarMensajeError('PORCENTAJE TIENE QUE SER MAYOR O IGUAL A 0.01');
            return;
        }

        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                const item = this.lregistros[i];
                let desc = item.pendiente * this.mcampos.porcentaje / 100;
                desc = parseFloat(desc.toFixed(2));
                item.condonado = desc;
            }
        }
        this.sumar();
    }

    public sumar() {
        this.totalrubros = 0;
        this.totalcondonado = 0;
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                const item = this.lregistros[i];
                if (!this.estaVacio(item.pendiente) && !isNaN(item.pendiente)) {
                    this.totalrubros += parseFloat(item.pendiente);
                }
                if (item.condonar && !this.estaVacio(item.condonado) && !isNaN(item.condonado)) {
                    this.totalcondonado += parseFloat(item.condonado);
                }
            }
        }
        this.totalrubros = parseFloat(this.totalrubros.toFixed(2));
        this.totalcondonado = parseFloat(this.totalcondonado.toFixed(2));
    }

    seleccionarTodos() {
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                this.lregistros[i].condonar = this.condonartodos;
            }
        }
        this.sumar();
    }

    validarmonto(reg: any) {
        if (reg.condonado > reg.pendiente) {
            reg.condonado = reg.pendiente;
            super.mostrarMensajeError('VALOR A CONDONAR NO PUEDE SER SUPERIOR AL VALOR ADEUDADO');
        }
    }
}
