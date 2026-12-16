import { Component, OnInit, AfterViewInit, ViewChild, Output, EventEmitter, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { IngresoCompraComponent } from '../../../componentes/ingresoCompra.component';
import { ComprobanteCompraDetalleComponent } from './_comprobanteCompraDetalle.component';

@Component({
    selector: 'app-comprobante-compra',
    template: ``,
    standalone: true
})
export class ComprobanteCompraComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild(ComprobanteCompraDetalleComponent, { static: true })
    public detalle: ComprobanteCompraDetalleComponent;

    @Input()
    ingresocompra: any;

    lformapago: SelectItem[] = [{ label: '...', value: null }];

    lformapagoseleccionadas: number[] = [];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TadqFactura', 'COMPROBANTECOMPRA', true, true)
        this.componentehijo = this;
    }

    ngOnInit(): void {
        super.init();
        this.mcampos.camposfecha.fcomprobante = null;
        this.mcampos.camposfecha.fvalidez = null;
    }

    ngAfterViewInit(): void {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.cestatus = 'ING';
        this.registro.eselectronico = false;
        this.registro.esparterelacionada = false;
        this.registro.esactivofijo = false;
        this.registro.esinventario = false;
        this.registro.recibioenbodega = false;
        this.registro.sriprocesado = false;
        this.registro.esgastosdiferidos = false;
    }

    actualizar() {
        let strformaspago = this.lformapagoseleccionadas.join(',');
        this.registro.formaspago = strformaspago;
        super.actualizar();
    }

    eliminar() {
        super.eliminar();
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        this.lformapagoseleccionadas = !this.estaVacio(registro.formaspago) ? registro.formaspago.split(',').map(Number) : [];
        super.selectRegistro(registro);
        if (this.estaVacio(this.ingresocompra.comprobante.registro.csucursal)) {
            this.ingresocompra.comprobante.registro.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
            this.ingresocompra.comprobante.registro.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
            this.ingresocompra.fijarListaAgencias(this.ingresocompra.comprobante.registro.csucursal);
        }
    }

    consultar() {
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'N', 't.pk.cfacturacompra', this.mfiltros, this.mfiltrosesp); this.addConsulta(consulta);
        consulta.addSubquery('TtrbTipoComprobante', 'nombre', 'ntipocomprobante', 'i.pk = t.ctipocomprobante');
        consulta.addSubquery('TadqEstatus', 'nombre', 'nestado', 'i.pk = t.cestatus');
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.ccompania = t.pk.ccompania and i.pk.cpersona = t.cpersonaproveedor');
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersonaadministrador', 'i.pk.ccompania = t.pk.ccompania and i.pk.cpersona = t.cpersonaadministrador');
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
        this.ingresocompra.fijarListaAgencias(this.registro.csucursal);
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
