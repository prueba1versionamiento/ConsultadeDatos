import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { OperacionGastoDiferidoComponent } from './_operacionGastoDiferido.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { DataViewModule } from 'primeng/dataview';

@Component({
    selector: 'app-factura-detalle-compra-gastos-diferidos',
    templateUrl: '_facturaCompraDetalle.html',
    standalone: true,
    imports: [SharedModule, OperacionGastoDiferidoComponent, DataViewModule]
})
export class FacturaCompraDetalleComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild(OperacionGastoDiferidoComponent, { static: true })
    operacion: OperacionGastoDiferidoComponent;

    @Input() comprobante: BaseComponent;

    impuestovig: any;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TadqFacturaDetalle', 'FACTURADETALLEIVA', false, true)
        this.componentehijo = this;
    }

    ngOnInit(): void {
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
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cfacturacompra', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TgenProducto', 'nombre', 'ncategoria', 'i.pk.cmodulo = t.cmodulo and i.pk.cproducto = t.cproducto');
        consulta.addSubquery('TinvOperacion', 'nombre', 'nombre', 'i.pk = t.coperacion');
        consulta.addSubquery('TgenModulo', 'nombre', 'nmodulo', 'i.pk = t.cmodulo');
        consulta.addSubquery('TadqFactura', 'descripcion', 'ndescripcionliquidacion', 'i.pk.ccompania = t.pk.ccompania and i.pk.cfacturacompra = t.cfacturareembolso');
        consulta.cantidad = 500;

        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
        this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.mfiltros.recibidoengastosdiferidos = false;
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);

    }

    grabar(): void {
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    validaGrabar() {
        return true;
    }

    public postCommit(resp: any, dtoext = null) {
        super.postCommitEntityBean(resp, dtoext);
    }

    public mostrarPrecioUnitarioIva(reg: any): number {
        if (!this.estaVacio(reg.mdatos.porcentaje0)) {
            return ((reg.mdatos.porcentaje0 / 100) + 1) * reg.preciounitario;
        }
        if (!this.estaVacio(reg.mdatos.porcentaje12)) {
            return ((reg.mdatos.porcentaje12 / 100) + 1) * reg.preciounitario;
        }
        if (!this.estaVacio(reg.mdatos.porcentaje14)) {
            return ((reg.mdatos.porcentaje14 / 100) + 1) * reg.preciounitario;
        }
        return reg.preciounitario;
    }

    public mostrarSubtotalIva(reg: any): number {
        return this.mostrarPrecioUnitarioIva(reg) * reg.cantidad;
    }

    public mostrartotalIva(reg: any): number {
        return this.mostrarSubtotalIva(reg) - reg.descuento;
    }

    actualizarRegistro(event, reg: any) {
        reg.recibidoengastosdiferidos = event.checked;
    }

    agregarGastoDiferido(reg: any) {
        this.operacion.mcampos.cmodulo = reg.cmodulo;
        this.operacion.mcampos.cproducto = reg.cproducto;
        this.operacion.mcampos.ctipoproducto = reg.ctipoproducto;
        this.operacion.mcampos.total = reg.mdatos.valordetfac;
        this.operacion.mcampos.esdevengodiario = reg.mdatos.esdevengodiario;
        this.operacion.mostrarLovTipoActivo();

        //Dejar solo la frecuencia mensual
        this.operacion.armarFrecuenciaMensual();
    }

}
