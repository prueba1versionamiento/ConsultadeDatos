import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovCuentasContablesComponent } from '@cima/modulos/contabilidad/lov/cuentascontables/componentes/lov.cuentasContables.component';
import { LovModulosComponent } from '@cima/modulos/generales/lov/modulos/componentes/lov.modulos.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-impuesto-cuenta',
    template: `<app-lov-modulos (eventoLov)=fijarLovModulo($event)></app-lov-modulos>
               <app-lov-cuentas-contables (eventoCuentaContable)=fijarLovCuentaContableSelec($event) class="p-text-right"></app-lov-cuentas-contables>`,
    standalone: true,
    imports: [SharedModule, LovModulosComponent, LovCuentasContablesComponent]
})
export class ImpuestoCuentaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovCuentasContablesComponent, { static: false })
    private lovCuentas: LovCuentasContablesComponent;

    @ViewChild(LovModulosComponent, { static: false })
    private lovmodulo: LovModulosComponent;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TtrbImpuestoCuenta', 'TTRBIMPUESTOCUENTA', false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.autoconsulta = false;
    }

    ngAfterViewInit() {
    }

    crearNuevo(regimpuesto) {
        if (this.estaVacio(regimpuesto)) {
            return;
        }

        super.crearNuevo();
        this.registro.pk.cimpuesto = regimpuesto.pk;
        this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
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

    public ejecutarCons(event) {
        this.consultar();
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.ccuenta', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TgenModulo', 'nombre', 'nmodulo', 'i.pk = t.pk.cmodulo');
        consulta.addSubquery('TconCatalogo', 'nombre', 'ncuenta', 'i.pk.ccuenta = t.ccuenta');
        consulta.cantidad = 25;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any, dtoext = null) {
        super.postCommitEntityBean(resp, dtoext);
    }

    mostrarLovModulo(): void {
        if (!this.lovmodulo.consulto) {
            this.lovmodulo.consultar();
        }
        this.lovmodulo.showDialog();
    }

    fijarLovModulo(event: any): void {
        if (event.registro !== undefined) {
            this.registro.pk.cmodulo = event.registro.pk;
            this.registro.mdatos.nmodulo = event.registro.nombre;
        }
    }

    mostrarLovCuentaContable(): void {
        this.lovCuentas.mfiltros.movimiento = true;
        if (!this.lovCuentas.consulto) {
            this.lovCuentas.consultar();
        }
        this.lovCuentas.showDialog();
    }

    fijarLovCuentaContableSelec(reg: any): void {
        this.registro.ccuenta = reg.registro.pk.ccuenta;
        this.registro.mdatos.ncuenta = reg.registro.nombre;
    }

    obtenerCuentasImpuesto(regimpuesto) {
        let lreg = [];
        for (const item of this.lregistros) {
            if (item.pk.cimpuesto === regimpuesto.pk) {
                lreg.push(item);
            }
        }
        return lreg;
    }
}
