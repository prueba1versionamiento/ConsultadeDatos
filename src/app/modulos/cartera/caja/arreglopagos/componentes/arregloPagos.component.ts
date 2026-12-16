import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ElementRef } from '@angular/core';
import { LovOperCarteraComponent } from '@cima/modulos/cartera/lov/oper/componentes/lov.operCartera.component';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-arreglo-pago',
    templateUrl: 'arregloPagos.html',
    standalone: false
})
export class ArregloPagosComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovOperCarteraComponent, { static: false })
    private lovOperacion: LovOperCarteraComponent;

    @ViewChild('tblpago', { static: false }) tblpago: ElementRef;

    consultaRubros = true;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'DtoRubro', 'RUBROS', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros);
        this.rqMantenimiento.mantieneplazo = 1;
    }

    ngAfterViewInit() {
    }

    // Inicia CONSULTA *********************

    consultar() {
        this.rqConsulta.mdatos.CODIGOCONSULTA = 'RUBROSTRANSACCION';
        super.consultar();
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        if (this.consultaRubros) {
            super.postQueryEntityBean(resp);
        }
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        if (this.estaVacio(this.mcampos.coperacion)) {
            this.mostrarMensajeError('NÚMERO DE CUENTA (OPERACIÓN) REQUERIDA');
            return;
        }
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.coperacion = this.mcampos.coperacion;
        this.crearDtoMantenimiento();
        super.grabar({ multiplecommit: false });
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1, true);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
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
        this.consultarDatosOperacion();
    }

    /**Muestra lov de operaciones de cartera. */
    mostrarLovOperacionCartera(): void {
        this.lovOperacion.mfiltrosesp.cestatus = 'in (\'VIG\',\'VEN\')';
        this.lovOperacion.showDialogPersona();
    }

    /**Retorno de lov de operacion de cartera. */
    fijarLovOperacionCarteraSelec(reg: any): void {
        this.mcampos.coperacion = reg.registro.coperacion;
        this.consultarDatosOperacion();
    }

    public consultarDatosOperacion() {
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'SALDOARREGLOPAGOS';
        rqConsulta.coperacion = this.mcampos.coperacion;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    this.mcampos.valor = resp.SALDO[0]['saldo'];
                    this.mcampos.valorcuota = resp.OPERACION[0]['valorcuota'];
                    this.tblpago['el'].nativeElement.getElementsByTagName('input')[0].focus();
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    private actualizarMonto() {
        this.rqMantenimiento.monto = 0;
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                this.rqMantenimiento.monto = this.rqMantenimiento.monto + this.lregistros[i].monto;
            }
        }
        return this.rqMantenimiento.monto;
    }
}
