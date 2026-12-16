import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovProductosComponent } from '@cima/modulos/inventario/lov/productos/componentes/lov.productos.component';
import { LovProductoacfComponent } from '@cima/modulos/activosfijos/lov/productoacf/componentes/lov.productoacf.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-comprobante-detalle',
    templateUrl: '_comprobanteCompraDetalle.html',
    standalone: true,
    imports: [SharedModule]
})
export class ComprobanteCompraDetalleComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('lovProductos', { static: true })
    public lovproductos: LovProductosComponent;

    @ViewChild(LovProductoacfComponent, { static: false })
    public lovproductoctivo: LovProductoacfComponent;

    @Input() comprobante: BaseComponent;

    public cantidadminima = 0;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TadqFacturaDetalle', 'COMPROBANTEDETALLECOMPRA', false, true)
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
        consulta.addSubquery('TinvOperacion', 'esinventario', 'esinventarioproducto', 'i.pk = t.coperacion');
        consulta.addSubquery('TgenModulo', 'nombre', 'nmodulo', 'i.pk = t.cmodulo');
        consulta.addSubquery('TadqFactura', 'descripcion', 'ndescripcionliquidacion', 'i.pk.ccompania = t.pk.ccompania and i.pk.cfacturacompra = t.cfacturareembolso');
        // consulta.addSubquery('TinvOperacionImpuesto o, TtrbImpuesto', 'porcentaje', 'porcentaje', 'i.pk = o.cimpuesto and o.coperacion = t.coperacion');
        consulta.addSubquery('TadqFactDetalleImpuesto', 'porcentaje', 'porcentaje0', 'i.pk.cfacturacompra = t.pk.cfacturacompra and i.pk.ccompania = t.pk.ccompania and i.pk.cdetalle = t.pk.cdetalle and i.pk.cimpuesto = 1');
        consulta.addSubquery('TadqFactDetalleImpuesto', 'porcentaje', 'porcentaje12', 'i.pk.cfacturacompra = t.pk.cfacturacompra and i.pk.ccompania = t.pk.ccompania and i.pk.cdetalle = t.pk.cdetalle and i.pk.cimpuesto = 2');
        consulta.addSubquery('TadqFactDetalleImpuesto', 'porcentaje', 'porcentaje14', 'i.pk.cfacturacompra = t.pk.cfacturacompra and i.pk.ccompania = t.pk.ccompania and i.pk.cdetalle = t.pk.cdetalle and i.pk.cimpuesto = 3');
        consulta.addSubqueryPorSentencia('select ABS(COALESCE(p.cantidadrecibida, 0) - p.cantidad)  from TadqFacturaDetalle p where p.pk.cfacturacompra = t.pk.cfacturacompra and p.pk.ccompania = t.pk.ccompania and p.pk.cdetalle = t.pk.cdetalle ', 'ncantidadpendiente');
        consulta.cantidad = 500;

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

    recibioEnBodega(reg: any) {
        this.lregistros.forEach(registro => {
            if (registro.pk.ccompania == reg.pk.ccompania && registro.pk.cdetalle == reg.pk.cdetalle && registro.pk.cfacturacompra == reg.pk.cfacturacompra) {
                const cantidad = Number.parseInt(registro.cantidadrecibida);
                registro.cantidadrecibida = null;
                if (cantidad <= registro.mdatos.ncantidadpendiente && cantidad >= this.cantidadminima) {
                    registro.cantidadrecibida = cantidad;
                }
            }
        });

        const [registro] = this.lregistros.filter(o => {
            if (o.mdatos.ncantidadpendiente === 0) {
                return o.cantidad !== o.cantidadrecibida
            } else {
                return o.mdatos.ncantidadpendiente !== o.cantidadrecibida
            }
        });

        if (this.estaVacio(registro)) {
            this.comprobante.registro.recibioenbodega = true;
        } else {
            this.comprobante.registro.recibioenbodega = false;
        }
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

}