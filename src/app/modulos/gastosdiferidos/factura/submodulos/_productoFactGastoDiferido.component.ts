import { Component, OnInit, AfterViewInit, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';

@Component({
    selector: 'app-producto-fact-gastos-diferidos',
    template: ``,
    standalone: true
})
export class ProductoFactGastoDiferidoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @Output() eventoComponent = new EventEmitter();

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TgenTipoProducto', 'TGENTIPOPRODUCTO', true);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init();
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

        const consulta = super.crearConsulta(this.entityBean, 'N', 't.nombre', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TgadTipoProducto', 'mesesvidautil', 'mesesvidautil', 'i.pk.cmodulo = t.pk.cmodulo and i.pk.cproducto = t.pk.cproducto and i.pk.ctipoproducto = t.pk.ctipoproducto');
        consulta.addSubquery('TgadTipoProducto', 'cdetallemetododeprec', 'cdetallemetododeprec', 'i.pk.cmodulo = t.pk.cmodulo and i.pk.cproducto = t.pk.cproducto and i.pk.ctipoproducto = t.pk.ctipoproducto');
        consulta.addSubquery('TgadTipoProducto', 'cdetallefechadeprec', 'cdetallefechadeprec', 'i.pk.cmodulo = t.pk.cmodulo and i.pk.cproducto = t.pk.cproducto and i.pk.ctipoproducto = t.pk.ctipoproducto');
        consulta.addSubquery('TgadTipoProducto', 'ctipoproductocampo', 'ctipoproductocampo', 'i.pk.cmodulo = t.pk.cmodulo and i.pk.cproducto = t.pk.cproducto and i.pk.ctipoproducto = t.pk.ctipoproducto');
        consulta.addSubquery('TgenModulo', 'nombre', 'nmodulo', 'i.pk = t.pk.cmodulo');

        consulta.cantidad = 1;
        this.addConsulta(consulta);

        return consulta;
    }


    public fijarFiltrosConsulta() {
        this.mfiltros.activo = true;
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);

        if (resp.cod !== 'OK') {
            return;
        }

        this.eventoComponent.emit({ registro: this.registro });

    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.actualizar();

        //this.lmantenimiento = []; // Encerar Mantenimiento
        //this.crearDtoMantenimiento();
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any, dtoext = null) {
        super.postCommitEntityBean(resp, dtoext);
    }
}
