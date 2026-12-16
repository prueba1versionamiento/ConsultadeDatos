import { SelectItem } from 'primeng/api';
import { ProductosImpuestosComponent } from './_productosImpuestos.component';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovCategoriasComponent } from '@cima/modulos/inventarios/lov/categorias/componentes/lov.categorias.component';
import { LovImpuestosComponent } from '@cima/modulos/tributario/lov/impuestos/componentes/lov.impuestos.component';
import { LovCuentasContablesComponent } from '@cima/modulos/contabilidad/lov/cuentascontables/componentes/lov.cuentasContables.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { ListamultipleComponent } from '@cima/util/componentes/listamultiple/componentes/listamultiple.component';
@Component({
    selector: 'app-productos',
    templateUrl: 'productos.html',
    standalone: true,
    imports: [SharedModule, LovCategoriasComponent, ListamultipleComponent, LovImpuestosComponent, LovCuentasContablesComponent, ProductosImpuestosComponent]
})
export class ProductosComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('lovcategorias', { static: true })
    lovcategorias: LovCategoriasComponent;

    @ViewChild('lovcategoriasFiltros', { static: true })
    lovcategoriasFiltro: LovCategoriasComponent;

    @ViewChild('lovCompras', { static: true })
    private lovImpuestoCompras: LovImpuestosComponent;

    @ViewChild('lovVentas', { static: true })
    private lovImpuestoVentas: LovImpuestosComponent;

    @ViewChild('lovctacompra', { static: false })
    private lovctacompra: LovCuentasContablesComponent;

    @ViewChild('lovctagastoventa', { static: false })
    private lovctagastoventa: LovCuentasContablesComponent;

    @ViewChild(ProductosImpuestosComponent, { static: true })
    impuestos: ProductosImpuestosComponent;

    public lestados: any = [{ label: '...', value: null }];

    public ltipoproducto: SelectItem[] = [{ label: '...', value: null }];

    public limpuestos: any = [];

    esgastosdiferidos: boolean = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TinvOperacion', 'PRODUCTOINV', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
        this.llamarnuevo = false;
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.registro.optlock = 0;
        this.registro.cestatus = 'ACT';
        this.registro.cmoneda = 'USD';
        this.registro.permitecompra = true;
        this.registro.permiteventa = false;
        this.registro.esinventario = false;
        this.registro.esgastosdiferidos = false;
        this.esgastosdiferidos = false;
        this.registrarEtiqueta(this.registro, this.lestados, 'cestatus', 'nestado');
    }

    crearNuevoGastoDiferido() {
        super.crearNuevo();
        this.registro.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.registro.optlock = 0;
        this.registro.cestatus = 'ACT';
        this.registro.cmoneda = 'USD';
        this.registro.permitecompra = false;
        this.registro.permiteventa = false;
        this.registro.esinventario = false;
        this.registro.esgastosdiferidos = true;
        this.esgastosdiferidos = true;
        this.registrarEtiqueta(this.registro, this.lestados, 'cestatus', 'nestado');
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
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TinvEstatus', 'nombre', 'nestado', 'i.pk=t.cestatus');
        consulta.addSubquery('TgenProducto', 'nombre', 'nproducto', 'i.pk.cmodulo=t.cmodulo and i.pk.cproducto=t.cproducto');
        consulta.addSubquery('TgenTipoProducto', 'nombrebreadcrumb', 'ncategoria', 'i.pk.cmodulo=t.cmodulo and i.pk.cproducto=t.cproducto and i.pk.ctipoproducto=t.ctipoproducto');
        consulta.addSubquery('TconCatalogo', 'nombre', 'ncuentacompra', 'i.pk.ccuenta = t.ccuentacompra');
        consulta.addSubquery('TconCatalogo', 'nombre', 'nccuentacostoventa', 'i.pk.ccuenta = t.ccuentacostoventa');
        consulta.addSubquery('TconCatalogo', 'nombre', 'nccuentaventa', 'i.pk.ccuenta = t.ccuentaventa');

        consulta.cantidad = 80;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);

        // Filtrar impuestos por producto
        if (!this.estaVacio(this.lregistros)) {
            const coperaciones = [];
            for (const iterator of this.lregistros) {
                coperaciones.push(iterator.pk)
            }
            const coperacionesfiltro = coperaciones.join();
            this.impuestos.mfiltrosesp.coperacion = `in (${coperacionesfiltro})`;
            this.impuestos.consultar();
        }
    }

    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento

        super.addMantenimientoPorAlias(this.alias, this.getMantenimiento(1));
        super.addMantenimientoPorAlias(this.impuestos.alias, this.impuestos.getMantenimiento(2));
        super.grabar();
    }



    public postCommit(resp: any) {
        this.postCommitEntityBean(resp, this.getDtoMantenimiento(this.alias));
        this.impuestos.postCommit(resp, this.getDtoMantenimiento(this.impuestos.alias));
    }

    mostrarLovCategorias(): void {
        this.lovcategorias.mfiltrosigual.pk_cmodulo = this.esgastosdiferidos ? 46 : 30;
        this.lovcategorias.showDialog();
    }

    fijarLovCategorias(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.cmodulo = reg.registro.pk.cmodulo;
            this.registro.cproducto = reg.registro.pk.cproducto;
            this.registro.ctipoproducto = reg.registro.pk.ctipoproducto;
            this.registro.mdatos.ncategoria = reg.registro.nombrebreadcrumb;
            this.registro.mdatos.nproducto = reg.registro.mdatos.nproducto;
        }
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consestado = super.crearConsulta('TinvEstatus', 'Y', 't.nombre', null, { pk: 'in(\'ACT\', \'INA\')' }, null);
        this.addConsultaCatalogos('ESTADOS', consestado, this.lestados, super.llenaListaCatalogo, 'pk');

        const consTipoProducto = super.crearConsulta('TgenProducto', 'Y', 't.nombre', { pk_cmodulo: 30 }, null, null);
        consTipoProducto.cantidad = 40;
        this.addConsultaCatalogos('TIPOPRODUCTO', consTipoProducto, this.ltipoproducto, super.llenaListaCatalogo, 'pk.cproducto');

        this.ejecutarConsultaCatalogos();
    }

    mostrarLovImpuestoCompras(): void {
        this.limpiarMensajes();
        this.lovImpuestoCompras.showDialog();
        if (!this.lovImpuestoCompras.consulto) {
            this.lovImpuestoCompras.consultar();
        }
    }

    fijarLovImpuestoComprasSelec(reg: any): void {
        this.fijarImpuestos(reg, 17);
    }

    mostrarLovImpuestoVentas(): void {
        this.limpiarMensajes();
        this.lovImpuestoVentas.showDialog();
        if (!this.lovImpuestoVentas.consulto) {
            this.lovImpuestoVentas.consultar();
        }
    }

    fijarLovImpuestoVentasSelec(reg: any): void {
        this.fijarImpuestos(reg, 15);
    }

    // Agrega nuevo registro en componente producto impuestos.
    fijarImpuestos(reg: any, cmodulo): void {
        for (const itemimp of this.impuestos.lregistros) {
            if (this.registro.pk === itemimp.coperacion) {
                if (itemimp.mdatos.ctipoimpuesto === reg.registro.ctipoimpuesto && itemimp.cmodulo === cmodulo) {
                    this.mostrarMensajeError(`EL TIPO DE IMPUESTO: ${reg.registro.mdatos.ntipoimpuesto} YA EXISTE`);
                    return;
                }
            }
        }
        this.impuestos.crearNuevo();
        this.impuestos.registro.coperacion = this.registro.pk;
        this.impuestos.registro.cimpuesto = reg.registro.pk;
        this.impuestos.registro.mdatos.nimpuesto = reg.registro.nombre;
        this.impuestos.registro.mdatos.ctipoimpuesto = reg.registro.ctipoimpuesto;
        this.impuestos.registro.cmodulo = cmodulo;
        this.impuestos.registro.mdatos.porcentaje = reg.registro.porcentaje;
        this.impuestos.registro.mdatos.ntipoimpuesto = reg.registro.mdatos.ntipoimpuesto;
        this.impuestos.registro.mdatos.esretencion = reg.registro.mdatos.esretencion;

        this.impuestos.llenarEtiquetaImpuesto(this.impuestos.registro);
        this.impuestos.actualizar();
    }

    editarImpuesto(data: any) {
        this.impuestos.selectRegistro(data.registro);
    }

    eliminarImpuesto(data: any) {
        this.impuestos.selectRegistro(data.registro);
        this.impuestos.eliminar();
    }


    mostrarLovCategoriaFiltro(): void {
        this.lovcategoriasFiltro.showDialog();
    }

    fijarLovCategoriasFiltro(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltros.cmodulo = reg.registro.pk.cmodulo;
            this.mfiltros.ctipoproducto = reg.registro.pk.ctipoproducto;
            this.mcampos.ncategoriafiltro = reg.registro.nombrebreadcrumb;
            this.consultar();
        }
    }

    limpiarFiltroCategoria() {
        delete this.mfiltros.cmodulo;
        delete this.mfiltros.ctipoproducto;
        delete this.mcampos.ncategoriafiltro;
        this.consultar();
    }

    mostrarLovCtaCompra(): void {
        this.lovctacompra.mfiltros.movimiento = true;
        this.lovctacompra.consultar();
        this.lovctacompra.showDialog();
    }

    fijarLovCtaCompra(reg: any): void {
        this.registro.ccuentacompra = reg.registro.pk.ccuenta;
        this.registro.mdatos.ncuentacompra = reg.registro.nombre;
    }

    mostrarLovCtaGastoVenta(): void {
        this.lovctagastoventa.mfiltros.movimiento = true;
        this.lovctagastoventa.consultar();
        this.lovctagastoventa.showDialog();
    }

    fijarLovCtaGastoVenta(reg: any): void {
        // this.registro.ccuentacostoventa = reg.registro.pk.ccuenta;
        // this.registro.mdatos.nccuentacostoventa = reg.registro.nombre;
        this.registro.ccuentaventa = reg.registro.pk.ccuenta;
        this.registro.mdatos.nccuentaventa = reg.registro.nombre;
    }

    cambiaPermiteCompra() {
        if (!this.registro.permitecompra) {
            this.registro.ccuentacompra = null;
            this.registro.mdatos.ncuentacompra = null;
        }
    }

    cambiaPermiteVenta() {
        if (!this.registro.permiteventa) {
            this.registro.ccuentacostoventa = null;
            this.registro.mdatos.nccuentacostoventa = null;
            this.registro.ccuentaventa = null;
            this.registro.mdatos.nccuentaventa = null;
        }
        if (this.registro.cproducto == 2) {
            this.registro.esinventario = false;
        }
    }

    cambiaEsInventario() {
        if (!this.registro.esinventario) {
            this.registro.ccuentainventario = null;
            this.registro.mdatos.ncuentainventario = null;
        }
    }
}
