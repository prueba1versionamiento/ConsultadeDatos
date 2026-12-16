import { Component, OnInit, AfterViewInit, ViewChild, Output, EventEmitter, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { OrdenCompraDetalleComponent } from './_ordenCompraDetalle.component';

@Component({
    selector: 'app-orden-compra',
    template: ``,
    standalone: true
})
export class OrdenCompraComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild(OrdenCompraDetalleComponent, { static: true })
    public detalle: OrdenCompraDetalleComponent;

    @Input()
    ingresoordencompra: any;

    lformapago: SelectItem[] = [{ label: '...', value: null }];

    lformapagoseleccionadas: number[] = [];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TadqOrdenCompra', 'ORDENCOMPRA', true, true)
        this.componentehijo = this;
    }

    ngOnInit(): void {
        super.init();
        this.registro.esactivofijo = false;
    }

    ngAfterViewInit(): void {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.cestadoorden = 'ING';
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
        if (this.estaVacio(this.ingresoordencompra.orden.registro.csucursal)) {
            this.ingresoordencompra.orden.registro.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
            this.ingresoordencompra.fijarListaAgencias(this.ingresoordencompra.orden.registro.csucursal);
            this.ingresoordencompra.orden.registro.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
        }
    }

    consultar() {
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'N', 't.pk.cordencompra', this.mfiltros, this.mfiltrosesp); this.addConsulta(consulta);
        consulta.addSubquery('TadqEstadoOrden', 'nombre', 'nestado', 'i.pk = t.cestadoorden');
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'nproveedor', 'i.pk.ccompania = t.pk.ccompania and i.pk.cpersona = t.cpersonaproveedor');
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
        this.ingresoordencompra.fijarListaAgencias(this.registro.csucursal);
    }

    grabar(): void {
        // this.actualizar();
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
