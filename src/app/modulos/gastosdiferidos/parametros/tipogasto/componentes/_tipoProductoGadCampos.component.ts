import { Component, OnInit, ViewChild, AfterViewInit, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovCatalogosDetalleComponent } from '@cima/modulos/generales/lov/catalogosdetalle/componentes/lov.catalogosDetalle.component';
import { LovCatalogosComponent } from '@cima/modulos/generales/lov/catalogos/componentes/lov.catalogos.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-tipoprod-gad-campo',
    templateUrl: '_tipoProductoCampos.html',
    standalone: true,
    imports: [SharedModule, LovCatalogosComponent, LovCatalogosDetalleComponent]
})
export class TipoProductoGadCamposComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @Input()
    mostrar: boolean;

    @ViewChild(LovCatalogosComponent, { static: false })
    private lovCatalogos: LovCatalogosComponent;

    @ViewChild(LovCatalogosDetalleComponent, { static: false })
    private lovCatalogosDetalle: LovCatalogosDetalleComponent;

    public regActualTipo = null;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TgadTipoProductoCampo', 'TGADTIPOPRODUCTOCAMPO', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.llamarnuevo = false;
    }

    ngAfterViewInit() {
        this.lovCatalogosDetalle.mdesabilitaFiltros['pk_ccatalogo'] = true;
        this.lovCatalogosDetalle.mfiltros.pk_ccatalogo = 6;
    }

    crearNuevo() {
        if (this.estaVacio(this.mfiltrosigual.pk_cmodulo)) {
            this.mostrarMensajeError('MODULO REQUERIDO');
            return;
        }
        super.crearNuevo();
        this.registro.cmodulo = this.regActualTipo.pk.cmodulo;
        this.registro.cproducto = this.regActualTipo.pk.cproducto;
        this.registro.ctipoproducto = this.regActualTipo.pk.ctipoproducto;
        this.registro.tipodatoccatalogo = 6;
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
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.orden', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TgenCatalogo', 'nombre', 'ncatalogo', 'i.pk = t.ccatalogo');
        consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'ntipodato', 'i.pk.ccatalogo = t.tipodatoccatalogo and i.pk.cdetalle = t.tipodatocdetalle');

        consulta.cantidad = 10000;
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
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

    mostrarLovCatalogos(): void {
        this.lovCatalogos.showDialog();
    }

    fijarLovCatalogosSelec(reg: any): void {
        if (!this.estaVacio(reg.registro)) {
            this.registro.ccatalogo = reg.registro.pk;
            this.registro.mdatos.ncatalogo = reg.registro.nombre;
        }
    }

    mostrarLovTipodato(): void {
        if (!this.lovCatalogosDetalle.consulto) {
            this.lovCatalogosDetalle.consultar();
        }
        this.lovCatalogosDetalle.showDialog();
    }

    fijarLovTipodatoSelec(reg: any): void {
        if (!this.estaVacio(reg.registro)) {
            this.registro.tipodatoccatalogo = reg.registro.pk.ccatalogo;
            this.registro.tipodatocdetalle = reg.registro.pk.cdetalle;
            this.registro.mdatos.ntipodato = reg.registro.nombre;
            if (this.registro.tipodatocdetalle !== 5) {
                this.registro.ccatalogo = null;
                this.registro.mdatos.ncatalogo = null;
                this.registro.longitud = null;
            }
        }
    }

    obtnerListaPorTipo() {
        const lactual = [];
        if (!this.estaVacio(this.regActualTipo)) {
            for (const reg of this.lregistros) {
                if (
                    reg.cmodulo === this.regActualTipo.pk.cmodulo &&
                    reg.cproducto === this.regActualTipo.pk.cproducto &&
                    reg.ctipoproducto === this.regActualTipo.pk.ctipoproducto) {
                    lactual.push(reg);
                }
            }
        }
        return lactual;
    }
}
