import { SelectItem, ConfirmationService } from 'primeng/api';
import { Component, OnInit, AfterViewInit, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { IngresoCompraComponent } from '@cima/modulos/compras/originacion/ingresocompra/componentes/ingresoCompra.component';

@Component({
    selector: 'app-comprobante-errores',
    template: ``,
    standalone: true,
})
export class ComprobanteErroresComponent extends BaseComponent implements OnInit, AfterViewInit {

    @Input()
    ingresocompra: IngresoCompraComponent;

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'TtrbComprobanteError', 'SRILENVIOERRORES', false, true)
    }

    ngOnInit(): void {
        this.componentehijo = this;
        super.init();
    }

    ngAfterViewInit(): void {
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

    consultar() {
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.csecuencia', this.mfiltros, this.mfiltrosesp);
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
        this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    grabar(): void {
        this.actualizar();
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    validaGrabar() {
        return super.validaGrabar('NO HA REALIZADO LA VALIDACIÓN DEL FORMULARIO[INFORMACION GENERAL]');
    }

    public postCommit(resp: any, dtoext = null) {
        super.postCommitEntityBean(resp, dtoext);
    }

    fijarImpuestoConsolidado(limpuestosiva: any, limpuestosotros: any) {
        for (const iterator of this.lregistros) {
            this.selectRegistro(iterator);
            this.eliminar();
        }
        for (const iterator of limpuestosiva) {
            this.crearNuevo();
            this.registro.pk.cimpuesto = iterator.cimpuesto;
            this.registro.porcentaje = iterator.porcentaje;
            this.registro.baseimponible = iterator.baseimponible;
            this.registro.valor = iterator.valor;
            this.actualizar();
        }
        if (!this.estaVacio(limpuestosotros)) {
            for (const iterator of limpuestosotros) {
                this.crearNuevo();
                this.registro.pk.cimpuesto = iterator.cimpuesto;
                this.registro.porcentaje = iterator.porcentaje;
                this.registro.baseimponible = iterator.baseimponible;
                this.registro.valor = iterator.valor;
                this.actualizar();
            }
        }
    }
}
