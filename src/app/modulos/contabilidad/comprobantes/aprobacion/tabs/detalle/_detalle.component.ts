import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-detalle',
    templateUrl: '_detalle.html',
    standalone: true,
    imports: [SharedModule]
})
export class DetalleComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    public sumadeb: any;

    public sumacred: any;

    public dif: any;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TconComprobanteDetalle', 'DETALLE', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.mcampos.nsucursal = this.appService.dtoServicios.mradicacion.nsucursal;
        this.mcampos.nagencia = this.appService.dtoServicios.mradicacion.nagencia;
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        //
    }

    actualizar() {
        //
    }

    eliminar() {
        //
    }

    cancelar() {
        //
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta() {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.secuencia', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TconCatalogo', 'nombre', 'ncuenta', 'i.pk.ccuenta = t.ccuenta and i.pk.ccompania = t.pk.ccompania');
        consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursaltransf', 'i.pk.csucursal = t.csucursaltransf and i.pk.ccompania = t.pk.ccompania');
        consulta.cantidad = 3000;
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return this.validaFiltrosRequeridos();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        this.sumaDebitosCreditos();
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


    sumaDebitosCreditos() {
        this.sumadeb = 0;
        this.sumacred = 0;
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                const item = this.lregistros[i];
                const monto = this.estaVacio(item.monto) ? 0 : item.monto;
                if (item.debito != null && item.debito) {
                    this.sumadeb = this.sumadeb + monto;
                } else {
                    this.sumacred = this.sumacred + monto;
                }
            }
        }
        this.dif = this.sumacred - this.sumadeb;

        this.sumadeb = this.sumadeb.toFixed(2);
        this.sumacred = this.sumacred.toFixed(2);
        this.dif = this.dif.toFixed(2);
    }

}
