import { PersonaDetalleComponent } from './../../infgeneral/componentes/_personaDetalle.component';
import { SelectItem } from 'primeng/api';
import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovProductosComponent } from '@cima/modulos/inventario/lov/productos/componentes/lov.productos.component';
import { LovProductoacfComponent } from '@cima/modulos/activosfijos/lov/productoacf/componentes/lov.productoacf.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
    selector: 'app-productos-proveedor',
    templateUrl: 'productosProveedor.html',
    standalone: true,
    imports: [SharedModule, LovProductosComponent, LovProductoacfComponent]
})
export class ProductosProveedorComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @Input()
    proveedor: BaseComponent;

    @ViewChild('lovProductos', { static: true })
    public lovproductos: LovProductosComponent;

    @ViewChild(LovProductoacfComponent, { static: false })
    public lovproductoctivo: LovProductoacfComponent;

    public lformapago: SelectItem[] = [{ label: '...', value: null }];

    public esInventario = true;

    public nproducto: String = null;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TadqProductoProveedor', 'TADQPRODUCTOPROVEEDOR', false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.llamarnuevo = false;
    }

    ngAfterViewInit() {
    }

    crearNuevo(event: boolean) {
        super.crearNuevo();
        this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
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
        if (this.estaVacio(registro.coperacion)) {
            this.esInventario = false;
        } else {
            this.esInventario = true;
        }
        super.selectRegistro(registro);
    }

    public ejecutarCons(event) {
        this.consultar();
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TgenModulo', 'nombre', 'nmodulo', 'i.pk = t.cmodulo');
        consulta.addSubquery('TinvOperacion', 'nombre', 'nproductoinv', 'i.pk = t.coperacion and i.cmodulo = t.cmodulo and i.cproducto = t.cproducto and i.ctipoproducto = t.ctipoproducto ');
        consulta.addSubquery('TgenTipoProducto', 'nombre', 'nproductoact', 'i.pk.cmodulo = t.cmodulo and i.pk.cproducto = t.cproducto and i.pk.ctipoproducto = t.ctipoproducto ');

        consulta.cantidad = 80;
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
        this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    }

    validaFiltrosConsulta(): boolean {
        this.validaFiltros = false;
        return super.validaFiltrosConsulta();
    }

    public postQuery(resp: any) {
        if (this.estaVacio(this.proveedor.registro.pk.cpersona)) {
            this.mostrarMensajeError('PROVEEDOR REQUERIDO');
            return false;
        }
        super.postQueryEntityBean(resp);
    }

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

    mostrarLovProducto() {
        this.lovproductos.escompra = 'C';
        if (!this.lovproductos.consulto) {
            this.lovproductos.consultar();
        }
        this.lovproductos.showDialog();

    }

    fijarLovProductoSelec(reg: any) {
        this.registro.coperacion = reg.registro.coperacion;
        this.registro.cmodulo = reg.registro.cmodulo;
        this.registro.mdatos.nmodulo = reg.registro.nmodulo;
        this.registro.cproducto = reg.registro.cproducto;
        this.registro.ctipoproducto = reg.registro.ctipoproducto;
        this.registro.mdatos.nproductoinv = reg.registro.nombre;
    }

    mostrarLovProductoActivos(event: any) {
        if (!this.lovproductoctivo.consulto) {
            this.lovproductoctivo.consultar();
        }
        this.lovproductoctivo.showDialog();
    }

    fijarLovProductoActivoSelec(reg: any) {
        this.registro.cmodulo = reg.registro.cmodulo;
        this.registro.mdatos.nmodulo = reg.registro.nmodulo;
        this.registro.cproducto = reg.registro.cproducto;
        this.registro.ctipoproducto = reg.registro.ctipoproducto;
        this.registro.mdatos.nproductoact = reg.registro.nombre;
    }
}