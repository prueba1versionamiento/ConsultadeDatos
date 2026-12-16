import { SelectItem } from 'primeng/api';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovCuentasContablesComponent } from '@cima/modulos/contabilidad/lov/cuentascontables/componentes/lov.cuentasContables.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { SelectButtonModule } from 'primeng/selectbutton';
@Component({
    selector: 'app-motivo-nota',
    templateUrl: 'motivoNota.html',
    standalone: true,
    imports: [SharedModule, LovCuentasContablesComponent, SelectButtonModule]
})
export class MotivoNotaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovCuentasContablesComponent, { static: false })
    private lovCuentas: LovCuentasContablesComponent;

    public ltipnota: SelectItem[];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TtrbMotivoNotaCreDeb', 'MOTIVONOTACREDITODEBITO', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.ltipnota = [];
        this.ltipnota.push({ label: 'CRÉDITO', value: true });
        this.ltipnota.push({ label: 'DÉBITO', value: false });
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.cmodulo = this.mod;
        this.registro.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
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

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TconCatalogo', 'nombre', 'ncuenta', 'i.pk.ccuenta = t.ccuenta');
        consulta.cantidad = 80;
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

        for (const iter of this.lregistros) {
            if (iter.esnotacredito === true) {
                iter.mdatos.nnota = 'CRÉDITO'
            } else {
                iter.mdatos.nnota = 'DÉBITO'
            }
        }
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

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }

    /**Muestra lov de operaciones a la vista para creditos a cuenta. */
    mostrarLovCuentaContable(): void {
        this.lovCuentas.mfiltros.movimiento = true;
        this.lovCuentas.consultar();
        this.lovCuentas.showDialog();
    }

    /**Retorno de lov de operacion de vista. */
    fijarLovCuentaContableSelec(reg: any): void {
        this.registro.ccuenta = reg.registro.pk.ccuenta;
        this.registro.mdatos.ncuenta = reg.registro.nombre;
    }

    manejaNotaCredito(event: any): void {
        if (event.value === true) {
            this.mfiltros.esnotacredito = 1;
            this.consultar();
        } else {
            this.mfiltros.esnotacredito = 0;
            this.consultar();
        }
    }


    fijarTipoNota(event: any): void {
        if (event.value === true) {
            this.registro.mdatos.nnota = 'CRÉDITO'
        } else {
            this.registro.mdatos.nnota = 'DÉBITO'
        }

    }
}