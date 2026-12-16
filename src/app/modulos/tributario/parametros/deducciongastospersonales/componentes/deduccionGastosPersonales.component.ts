import { SelectItem } from 'primeng/api';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
@Component({
    selector: 'app-causal-renta',
    templateUrl: 'deduccionGastosPersonales.html',
    standalone: true,
    imports: [SharedModule]
})
export class DeduccionGastosPersonalesComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    public ltipogasto: SelectItem[] = [{ label: '...', value: null }]

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TtrbDeduccionGastosPer', 'DEDUCCIONGASTOSPERSONA', false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.ctipogastoccatalogo = 9407;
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
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.csecuencia', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'ntipogasto', 'i.pk.ccatalogo = t.ctipogastoccatalogo and i.pk.cdetalle = t.ctipogastocdetalle');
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

    public consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const mfiltrosTipo: any = { 'pk_ccatalogo': 9407, 'activo': true };
        const consultaTipoGasto = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.pk.cdetalle', null, null, mfiltrosTipo);
        consultaTipoGasto.cantidad = 100;
        this.addConsultaCatalogos('TIPOGASTO', consultaTipoGasto, this.ltipogasto, super.llenaListaCatalogo, 'pk.cdetalle');

        this.ejecutarConsultaCatalogos();
    }

    public cambiarTipoCargo(event: any) {
        for (const i in this.ltipogasto) {
            if (this.ltipogasto.hasOwnProperty(i)) {
                const reg: any = this.ltipogasto[i];
                if (reg.value === event.value) {
                    this.registro.mdatos.ntipogasto = reg.label;
                }
            }
        }
    }
}