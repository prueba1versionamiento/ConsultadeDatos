import { Component, OnInit, AfterViewInit, ViewChild, Output, EventEmitter, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { ComprobanteDetalleComponent } from './_comprobanteDetalle.component';

@Component({
    selector: 'app-comprobante',
    template: ``,
    standalone: true
})
export class ComprobanteComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild(ComprobanteDetalleComponent, { static: true })
    public detalle: ComprobanteDetalleComponent;

    @Input()
    ingresoventa: any;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TvenFactura', 'COMPROBANTEVENTA', true, true)
        this.componentehijo = this;
    }

    ngOnInit(): void {
        super.init();
        this.mcampos.camposfecha.fcomprobante = null;
    }

    ngAfterViewInit(): void {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.cestatus = 'BOR';
        this.registro.mdatos.nestado = 'BORRADOR';
        this.registro.sriprocesado = false;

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
        if (this.estaVacio(this.ingresoventa.comprobante.registro.csucursal)) {
            this.ingresoventa.comprobante.registro.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
            this.ingresoventa.fijarListaAgencias(this.ingresoventa.comprobante.registro.csucursal);
            this.ingresoventa.comprobante.registro.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
        } else {
            this.ingresoventa.fijarListaAgencias(this.ingresoventa.comprobante.registro.csucursal);
        }

        if (this.estaVacio(this.registro.ctipocomprobante)) {
            this.ingresoventa.comprobante.registro.ctipocomprobante = this.ingresoventa.tipoCompFactura?.pk;
            this.ingresoventa.comprobante.registro.mdatos.ntipocomprobante = this.ingresoventa.tipoCompFactura?.nombre;
        }
    }

    consultar() {
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'N', 't.pk.cfactura', this.mfiltros, this.mfiltrosesp); this.addConsulta(consulta);
        consulta.addSubquery('TtrbTipoComprobante', 'nombre', 'ntipocomprobante', 'i.pk = t.ctipocomprobante');
        consulta.addSubquery('TvenEstatus', 'nombre', 'nestado', 'i.pk = t.cestatus');
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersonacliente', 'i.pk.ccompania = t.pk.ccompania and i.pk.cpersona = t.cpersonacliente');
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

        this.selectRegistro(this.registro);
        this.ingresoventa.fijarListaAgencias(this.registro.csucursal);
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

    validaGrabar() {
        return super.validaGrabar('NO HA REALIZADO LA VALIDACIÓN DEL FORMULARIO[INFORMACION GENERAL]');
    }

    public postCommit(resp: any, dtoext = null) {
        super.postCommitEntityBean(resp, dtoext);
    }
}
