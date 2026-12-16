import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovCuentasContablesComponent } from '@cima/modulos/contabilidad/lov/cuentascontables/componentes/lov.cuentasContables.component';
import { LovCategoriasComponent } from '@cima/modulos/facturacion/lov/categorias/componentes/lov.categorias.component';
import { LovImpuestoComponent } from '@cima/modulos/generales/lov/impuesto/componentes/lov.impuesto.component';


@Component({
    selector: 'app-productos',
    templateUrl: 'productos.html',
    standalone: false
})
export class ProductosComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovCuentasContablesComponent, { static: false })
    private lovcuentasContables: LovCuentasContablesComponent;

    @ViewChild(LovCategoriasComponent, { static: false })
    private lovCategorias: LovCategoriasComponent;

    @ViewChild('iva', { static: false })
    private lovIva: LovImpuestoComponent;

    @ViewChild('ice', { static: false })
    private lovice: LovImpuestoComponent;

    @ViewChild('irbpnr', { static: false })
    private lovirbpnr: LovImpuestoComponent;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TfacProducto', 'TFACPRODUCTO', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.porcentajedescuento = 0;
        this.registro.modificable = false;
        this.registro.activo = true;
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

    public ejecutarCons(event) {
        this.consultar();
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TfacCategoria', 'nombre', 'ncategoria', 'i.pk=t.ccategoria');
        consulta.addSubquery('TfacImpuesto', 'nombre', 'niva', 'i.pk=t.cimpuestoiva');
        consulta.addSubquery('TfacImpuesto', 'nombre', 'nice', 'i.pk=t.cimpuestoice');
        consulta.cantidad = 20;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }

    mostrarlovcuentasContables(esCrear = false): void {
        this.lovcuentasContables.mfiltros.movimiento = true;
        this.lovcuentasContables.showDialog();
    }

    fijarLovCuentasContablesSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.mdatos.ncuenta = reg.registro.nombre;
            this.registro.codigocontable = reg.registro.pk.ccuenta;
        }
    }

    mostrarLovCategoria(): void {
        if (!this.lovCategorias.consulto) {
            this.lovCategorias.consultar();
        }
        this.lovCategorias.showDialog();
    }

    fijarLovCategoria(reg: any): void {
        this.registro.ccategoria = reg.registro.pk;
        this.registro.mdatos.ncategoria = reg.registro.nombre;
    }

    mostrarLovIva(): void {
        if (!this.lovIva.consulto) {
            this.lovIva.consultar();
        }
        this.lovIva.showDialog();
    }

    fijarLovIva(reg: any): void {
        this.registro.cimpuestoiva = reg.registro.pk;
        this.registro.mdatos.niva = reg.registro.nombre;
    }

    mostrarLovIce(): void {
        if (!this.lovice.consulto) {
            this.lovice.consultar();
        }
        this.lovice.showDialog();
    }

    fijarLovIce(reg: any): void {
        this.registro.cimpuestoice = reg.registro.pk;
        this.registro.mdatos.nice = reg.registro.nombre;
    }

    mostrarLovIrbpnr(): void {
        if (!this.lovirbpnr.consulto) {
            this.lovirbpnr.consultar();
        }
        this.lovirbpnr.showDialog();
    }

    fijarLovIrbpnr(reg: any): void {
        this.registro.cimpuestoirbpnr = reg.registro.pk;
        this.registro.mdatos.nirbpnr = reg.registro.nombre;
    }
}
