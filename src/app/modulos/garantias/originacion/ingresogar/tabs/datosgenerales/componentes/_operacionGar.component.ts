import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovCantonesComponent } from '../../../../../../generales/lov/cantones/componentes/lov.cantones.component';
import { LovPaisesComponent } from '../../../../../../generales/lov/paises/componentes/lov.paises.component';
import { LovProvinciasComponent } from '../../../../../../generales/lov/provincias/componentes/lov.provincias.component';
import { LovParroquiasComponent } from '@cima/modulos/generales/lov/parroquias/componentes/lov.parroquias.component';
import { LovOperacionPlazoComponent } from '@cima/modulos/plazo/lov/operacion/componentes/lov.operacionPlazo.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
    selector: 'app-operacion-gar',
    template: `<app-lov-paises (eventoCliente)=fijarLovPaisesSelec($event)></app-lov-paises>
             <app-lov-provincias (eventoCliente)=fijarLovProvinciasSelec($event)></app-lov-provincias>
             <app-lov-cantones (eventoCliente)=fijarLovCantonesSelec($event)></app-lov-cantones>
             <app-lov-parroquias (eventoCliente)="fijarLovParroquias($event)"></app-lov-parroquias>
             <app-lov-operacion-plazo (eventoOperPlazo)="fijarLovPlazoFijo($event)"></app-lov-operacion-plazo>`,
    standalone: true,
    imports: [SharedModule, LovPaisesComponent, LovProvinciasComponent, LovCantonesComponent, LovParroquiasComponent, LovOperacionPlazoComponent]
})
export class OperacionGarComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild(LovPaisesComponent, { static: false })
    private lovPaises: LovPaisesComponent;

    @ViewChild(LovProvinciasComponent, { static: false })
    private lovProvincias: LovProvinciasComponent;

    @ViewChild(LovCantonesComponent, { static: false })
    private lovCantones: LovCantonesComponent;

    @ViewChild(LovParroquiasComponent, { static: false })
    private lovParroquias: LovParroquiasComponent;

    @ViewChild(LovOperacionPlazoComponent, { static: false })
    private lovPlazo: LovOperacionPlazoComponent;

    public lproducto: SelectItem[] = [{ label: '...', value: null }];

    public ltipoproducto: SelectItem[] = [{ label: '...', value: null }];

    public ltipoproductototal: any = [];

    public ltipogarantia: SelectItem[] = [{ label: '...', value: null }];

    public ltiposbien = [];

    public ltipobien: SelectItem[] = [{ label: '...', value: null }];

    public lclasificacion: SelectItem[] = [{ label: '...', value: null }];

    public desabilitaCamposAutoliquidable = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TgarOperacion', 'TGAROPERACION', true, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init();
        this.mcampos.camposfecha.fvencimiento = null;
        this.mcampos.camposfecha.finscripcion = null;
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.cmodulo = 9;
        this.registro.cmoneda = 'USD';
    }

    actualizar() {
        super.actualizar();
    }

    eliminar() {
        super.eliminar();
    }

    cancelar() {
        super.cancelar();
        if (this.registro.cproducto !== undefined && this.registro.cproducto !== null) {
            this.fijarListaTipoProducto(this.registro.cproducto);
        }
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    // Inicia CONSULTA *********************
    consultar() {

    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'N', 't.pk', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TperPersonaDetalle', 'identificacion', 'identificacion', 'i.pk.cpersona = t.cpersona and i.pk.ccompania = t.ccompania ');
        consulta.addSubquery('TgenPais', 'nombre', 'npais', 'i.pk = t.cpais');
        consulta.addSubquery('TgenProvincia', 'nombre', 'nprovincia', 'i.pk.cpais = t.cpais and i.pk.cpprovincia=t.cpprovincia');
        consulta.addSubquery('TgenCanton', 'nombre', 'ncanton', 'i.pk.cpais = t.cpais and i.pk.cpprovincia=t.cpprovincia and i.pk.ccanton=t.ccanton');
        consulta.addSubquery('TgenParroquia', 'nombre', 'nparroquia', 'i.pk.cpais = t.cpais and i.pk.cpprovincia=t.cpprovincia and i.pk.ccanton=t.ccanton and i.pk.cparroquia=t.cparroquia');
        consulta.addSubquery('TgarEstatus', 'nombre', 'nestado', 'i.pk = t.cestatus');
        consulta.addSubquery('TgarOperacionSaldo', 'saldo', 'saldogarantia', 'i.pk = t.pk');
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {

    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    habilitarEdicion() {
        if (this.estaVacio(this.mfiltros.cpersona)) {
            this.mostrarMensajeError('PERSONA REQUERIDA');
            return false;
        }
        if (!this.validaFiltrosRequeridos()) {
            return false;
        }
        return super.habilitarEdicion();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        if (this.mfiltros.pk !== 0) {
            this.fijarListaTipoProducto(this.registro.cproducto);
            this.fijarListaTipoBien(this.registro.ctipogarantia);
        }

    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {

    }

    validaGrabar() {
        if ((this.registro.ctipogarantia == 'A12' || this.registro.ctipogarantia == 'A13') && this.tran === 5) {
            if (this.registro.numeroregistromercantil === null) {
                this.mostrarMensajeError('INGRESE LOS DATOS DEL REGISTRO MERCANTIL');
                return;
            }
        }
        return super.validaGrabar('NO HA REALIZADADO LA VALIDACIÓN DEL FORMULARIO[DATOS GENERAL]');
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any, dtoext = null) {
        super.postCommitEntityBean(resp, dtoext);
    }

    /**
     * Consuta informacion del producto de cartera.
     */
    public cambiarTipoProducto(): any {
        if (this.registro.cproducto === undefined || this.registro.cproducto === null) {
            this.registro.ctipoproducto = null;
            return;
        }
        this.fijarListaTipoProducto(Number(this.registro.cproducto));
        if (this.ltipoproducto.length < 1) {
            this.registro.ctipoproducto = null;
            return;
        }

        this.registro.ctipoproducto = this.ltipoproducto[1].value;
    }

    fijarListaTipoProducto(cproducto: any) {
        if (this.ltipoproducto.length > 1) {
            this.ltipoproducto = [{ label: '...', value: null }];
        }

        for (const i in this.ltipoproductototal) {
            if (this.ltipoproductototal.hasOwnProperty(i)) {
                const reg: any = this.ltipoproductototal[i];
                if (reg !== undefined && reg.value !== null && reg.pk.cproducto === Number(cproducto)) {
                    this.ltipoproducto.push({ label: reg.nombre, value: reg.pk.ctipoproducto });
                }
            }
        }
    }

    cambiaTipoGarantia() {
        this.desabilitaCamposAutoliquidable = false;
        if (this.registro.ctipogarantia === undefined || this.registro.ctipogarantia === null) {
            this.registro.ctipobien = null;
            return;
        }
        this.fijarListaTipoBien(this.registro.ctipogarantia);
        if (this.ltipogarantia.length === 0) {
            this.registro.ctipobien = null;
            return;
        }
    }

    fijarListaTipoBien(ctipogarantia: string) {
        this.ltipobien = [{ label: '...', value: null }];
        this.ltiposbien.filter((item: any) => item.pk.ctipogarantia === ctipogarantia && item.activo).forEach((item: any) => {
            this.ltipobien.push({ label: item.nombre, value: item.pk.ctipobien });
        });
    }

    /**Muestra lov de paises */
    mostrarLovPaises(): void {
        this.lovPaises.mfiltros.pk = 'EC';
        this.lovPaises.consultar();
        this.lovPaises.showDialog();
    }

    /**Retorno de lov de paises. */
    fijarLovPaisesSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.cpais = reg.registro.pk;
            this.registro.mdatos.npais = reg.registro.nombre;

            this.registro.cpprovincia = null;
            this.registro.mdatos.nprovincia = null;
            this.registro.ccanton = null;
            this.registro.mdatos.ncanton = null;
            this.mostrarLovProvincias();
        }
    }

    /**Muestra lov de provincias */
    mostrarLovProvincias(): void {
        if (this.estaVacio(this.registro.cpais)) {
            this.mostrarMensajeError('PAÍS REQUERIDO');
            return;
        }
        this.lovProvincias.mfiltros.pk_cpais = this.registro.cpais;
        this.lovProvincias.consultar();
        this.lovProvincias.showDialog();
    }

    /**Retorno de lov de provincias. */
    fijarLovProvinciasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.cpprovincia = reg.registro.pk.cpprovincia;
            this.registro.mdatos.nprovincia = reg.registro.nombre;

            this.registro.ccanton = null;
            this.registro.mdatos.ncanton = null;
            this.mostrarLovCantones();
        }
    }

    /**Muestra lov de cantones */
    mostrarLovCantones(): void {
        if (this.estaVacio(this.registro.cpais)) {
            this.mostrarMensajeError('PAÍS REQUERIDO');
            return;
        }
        if (this.estaVacio(this.registro.cpprovincia)) {
            this.mostrarMensajeError('PROVINCIA REQUERIDO');
            return;
        }
        this.lovCantones.mfiltros.pk_cpais = this.registro.cpais;
        this.lovCantones.mfiltros.pk_cpprovincia = this.registro.cpprovincia;
        this.lovCantones.consultar();
        this.lovCantones.showDialog();
    }

    /**Retorno de lov de cantones. */
    fijarLovCantonesSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.ccanton = reg.registro.pk.ccanton;
            this.registro.mdatos.ncanton = reg.registro.nombre;

            this.registro.cparroquia = null;
            this.registro.mdatos.nparroquia = null;
            this.mostrarLovParroquias();
        }
    }

    mostrarLovParroquias(): void {
        if (this.estaVacio(this.registro.cpais)) {
            this.mostrarMensajeError('PAÍS REQUERIDO');
            return;
        }
        if (this.estaVacio(this.registro.cpprovincia)) {
            this.mostrarMensajeError('PROVINCIA REQUERIDO');
            return;
        }
        if (this.estaVacio(this.registro.ccanton)) {
            this.mostrarMensajeError('CANTÓN REQUERIDO');
            return;
        }
        this.lovParroquias.mfiltros.pk_cpais = this.registro.cpais;
        this.lovParroquias.mfiltros.pk_cpprovincia = this.registro.cpprovincia;
        this.lovParroquias.mfiltros.pk_ccanton = this.registro.ccanton;
        this.lovParroquias.consultar();
        this.lovParroquias.showDialog();
    }

    /**Retorno de lov de parroquias. */
    fijarLovParroquias(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.cparroquia = reg.registro.pk.cparroquia;
            this.registro.mdatos.nparroquia = reg.registro.nombre;
        }
    }

    mostrarLovPlazoFijo(): void {
        if (this.registro.cpersona === undefined) {
            this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
            return;
        }

        this.lovPlazo.mfiltros.cpersona = this.registro.cpersona;
        this.lovPlazo.mfiltros.renovable = true;
        if (this.tran === 1) {
            this.lovPlazo.mfiltros.cestatus = 'VIG';
            this.lovPlazo.mfiltros.capitalizaintereses = true;
        }
        this.lovPlazo.consultar();
        this.lovPlazo.showDialog();
    }

    fijarLovPlazoFijo(reg: any): void {
        this.registro.numtitulovalor = reg.registro.coperacion;
        this.registro.montooriginal = Number(reg.registro.monto);

        this.registro.cpais = reg.registro.cpais;
        this.registro.cpprovincia = reg.registro.cpprovincia;
        this.registro.ccanton = reg.registro.ccanton;
        this.registro.cparroquia = reg.registro.cparroquia;

        if (!this.estaVacio(reg.registro.fvencimiento)) {
            this.registro.mdatos.fvencimiento = this.integerToDate(Number(reg.registro.fvencimiento));
        }
        if (!this.estaVacio(reg.registro.direccion)) {
            this.registro.direccion = reg.registro.direccion;
        }
        this.desabilitaCamposAutoliquidable = true;
        this.consultarCatalogos();
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const mfiltrosPais: any = { 'pk': this.registro.cpais };
        const consultaPais = super.crearConsulta('TgenPais', 'N', 't.nombre', null, null, mfiltrosPais);
        consultaPais.cantidad = 1;
        this.addConsultaCatalogos('PAIS', consultaPais, null, null, null);

        const mfiltrosProv: any = { 'pk_cpais': this.registro.cpais, 'pk_cpprovincia': this.registro.cpprovincia };
        const consultaProv = super.crearConsulta('TgenProvincia', 'N', 't.nombre', null, null, mfiltrosProv);
        consultaProv.cantidad = 1;
        this.addConsultaCatalogos('PROVINCIA', consultaProv, null, null, null);

        const mfiltrosCan: any = { 'pk_cpais': this.registro.cpais, 'pk_cpprovincia': this.registro.cpprovincia, 'pk_ccanton': this.registro.ccanton };
        const consultaCan = super.crearConsulta('TgenCanton', 'N', 't.nombre', null, null, mfiltrosCan);
        consultaCan.cantidad = 1;
        this.addConsultaCatalogos('CANTON', consultaCan, null, null, null);

        const mfiltrosParr: any = { 'pk_cpais': this.registro.cpais, 'pk_cpprovincia': this.registro.cpprovincia, 'pk_ccanton': this.registro.ccanton, 'pk_cparroquia': this.registro.cparroquia };
        const consultaParr = super.crearConsulta('TgenParroquia', 'N', 't.nombre', null, null, mfiltrosParr);
        consultaParr.cantidad = 1;
        this.addConsultaCatalogos('PARROQUIA', consultaParr, null, null, null);

        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {
        if (resp.PAIS) {
            this.registro.mdatos.npais = resp.PAIS.nombre;
        }
        if (resp.PROVINCIA) {
            this.registro.mdatos.nprovincia = resp.PROVINCIA.nombre;
        }
        if (resp.CANTON) {
            this.registro.mdatos.ncanton = resp.CANTON.nombre;
        }
        if (resp.PARROQUIA) {
            this.registro.mdatos.nparroquia = resp.PARROQUIA.nombre;
        }
    }
}
