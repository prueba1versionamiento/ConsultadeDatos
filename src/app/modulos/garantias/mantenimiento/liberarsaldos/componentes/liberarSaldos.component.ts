import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovOperCarteraComponent } from '@cima/modulos/cartera/lov/oper/componentes/lov.operCartera.component';
import { SharedModule } from '@cima/util/shared/shared.module';
@Component({
    selector: 'app-liberar-saldos',
    templateUrl: 'liberarSaldos.html',
    standalone: true,
    imports: [SharedModule, LovOperCarteraComponent],
})
export class LiberarSaldosComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovOperCarteraComponent, { static: true })
    private lovOperacion: LovOperCarteraComponent;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'LIBERARSALDO', true, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
        this.lovOperacion.mfiltrosesp.cestatus = `not in ('NEG','CAN')`;
    }

    crearNuevo() {
        // super.crearNuevo();
    }

    actualizar() {
        // super.actualizar();
    }

    eliminar() {
        // super.eliminar();
    }

    cancelar() {
        // super.cancelar();
    }

    public selectRegistro(registro: any) {
        // super.selectRegistro(registro);
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.rqConsulta.CODIGOCONSULTA = 'MONTOPRESTAMOPAGADO';
        this.rqConsulta.coperacion = this.mcampos.coperacion;
        // this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp);
        consulta.cantidad = 80;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /** Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);


        if (resp.cod === "OK" && !this.estaVacio(resp.MONTOPRESTAMOPAGADO)) {
            this.mcampos.montopagado = resp.MONTOPRESTAMOPAGADO.montocapital;
        }

    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.coperacion = this.mcampos.coperacion;
        this.rqMantenimiento.coperaciongarantia = this.mcampos.coperaciongarantia;
        this.rqMantenimiento.montopagado = this.mcampos.montopagado;
        this.rqMantenimiento.montoliberado = this.mcampos.montoliberado;

        if (this.estaVacio(this.rqMantenimiento.montopagado) || this.estaVacio(this.rqMantenimiento.montoliberado) || this.estaVacio(this.rqMantenimiento.coperaciongarantia)) {
            return this.mostrarMensajeError('VALIDAR FORMULARIO. LLENAR CAMPOS OBLIGATORIOS');
        }

        this.crearDtoMantenimiento();
        // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
        super.grabar({ multiplecommit: false });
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
    public manejarDatosLovOperacionCartera(resp: any) {
        if (resp.cod !== 'OK' || resp.TCAROPERACION[0].n_estatus === 'CANCELADA') {
            return;
        }

        this.mcampos.coperacion = resp.OPERACION[0].coperacion;
        this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
        this.consultar();
    }

    /**Muestra lov de operaciones de cartera. */
    mostrarLovOperacionCartera(): void {
        // this.lovOperacion.mfiltrosesp.cestatus = `not in ('NEG','CAN')`;
        this.lovOperacion.showDialogPersona();
    }


    /**Retorno de lov de operacion. */
    fijarLovOperacionCarteraSelec(reg: any): void {
        this.limpiarMensajes();
        this.mcampos.coperacion = reg.registro.coperacion;
        this.mcampos.cmoneda = reg.registro.cmoneda;
        this.consultar();
    }

    seleccionaGarantia(evento: any) {
        this.mcampos.coperaciongarantia = evento.data.pk.coperaciongarantia;
    }
}
