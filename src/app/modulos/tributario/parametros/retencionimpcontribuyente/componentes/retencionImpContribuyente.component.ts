import { SelectItem } from 'primeng/api';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovModulosComponent } from '@cima/modulos/generales/lov/modulos/componentes/lov.modulos.component';
import { LovImpuestosComponent } from '@cima/modulos/tributario/lov/impuestos/componentes/lov.impuestos.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-retencion-impcontrib',
    templateUrl: 'retencionImpContribuyente.html',
    standalone: true,
    imports: [SharedModule, LovModulosComponent, LovImpuestosComponent]
})
export class RetencionImpContribuyenteComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovModulosComponent, { static: false })
    private lovmodulo: LovModulosComponent;

    @ViewChild(LovImpuestosComponent, { static: false })
    private lovImpuesto: LovImpuestosComponent;

    public ltipoContribuyenteVende: SelectItem[] = [{ label: '...', value: null }];

    public lproductototal: any = [];

    public lproductos: SelectItem[] = [{ label: '...', value: null }];

    public lmodulosfiltros: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TtrbRetImpuestoContrib', 'TTRBRETIMPUESTOCONTRIB', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
        this.llamarnuevo = false;
    }

    ngAfterViewInit() {
        this.consultar();
    }

    crearNuevo() {
        if (this.estaVacio(this.mfiltros.ctipocontribuyentecompra)) {
            this.mostrarMensajeError('SELECCIONAR FILTROS');
            return;
        }
        this.lproductos = [{ label: '...', value: null }];
        super.crearNuevo();
        this.registro.ctipocontribuyentecompra = this.mfiltros.ctipocontribuyentecompra;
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
        this.fijarListaProductoModulo(registro.cmodulo);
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
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.cmodulo, t.ctipocontribuyentevende, t.cproducto, t.cimpuesto', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TtrbTipoContribuyente', 'nombre', 'nvende', 'i.pk = t.ctipocontribuyentevende');
        consulta.addSubquery('TgenModulo', 'nombre', 'nmodulo', 'i.pk = t.cmodulo');
        consulta.addSubquery('TgenProducto', 'nombre', 'nproducto', 'i.pk.cmodulo = t.cmodulo and i.pk.cproducto = t.cproducto');
        consulta.addSubquery('TtrbImpuesto', 'nombre', 'nimpuesto', 'i.pk = t.cimpuesto ');
        consulta.addSubquery('TtrbTipoImpuesto', 'nombre', 'ntipoimpuesto', 'i.pk = (select a.ctipoimpuesto from TtrbImpuesto a where a.pk = t.cimpuesto)');
        consulta.cantidad = 120;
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

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        let ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        const concompania = super.crearConsulta('TgenCompania', 'Y', 't.pk', { pk: ccompania }, null);
        concompania.cantidad = 40;
        this.addConsultaCatalogos('COMPANIA', concompania, null, super.llenaListaCatalogo, 'pk');

        const consultaModulo = super.crearConsulta('TgenModulo', 'Y', 't.pk', null, { pk: 'in(13, 30, 46)' });
        consultaModulo.cantidad = 40;
        this.addConsultaCatalogos('MODULOS', consultaModulo, this.lmodulosfiltros, super.llenaListaCatalogo, 'pk');

        const consultaTipoProd = super.crearConsulta('TgenProducto', 'Y', 't.pk.cmodulo', null, { pk_cmodulo: 'in( 13, 30, 46 )' });
        consultaTipoProd.cantidad = 40;
        this.addConsultaCatalogos('PRODUCTO', consultaTipoProd, null, super.llenaListaCatalogo, 'pk.cmodulo');

        const consultaTipoContriVende = super.crearConsulta('TtrbTipoContribuyente', 'Y', 't.nombre', null, null);
        consultaTipoContriVende.cantidad = 40;
        this.addConsultaCatalogos('CONTIBUYENTEVENDE', consultaTipoContriVende, this.ltipoContribuyenteVende, super.llenaListaCatalogo, 'pk');

        const consultaProveedor = super.crearConsulta('TtrbContribuyente', 'Y', 't.pk', { pk_cpersona: 0 }, null);
        consultaProveedor.addSubquery('TperPersonaDetalle', 'nombre', 'nproveedor', 'i.pk.cpersona=t.pk.cpersona');
        consultaProveedor.addSubquery('TtrbTipoContribuyente', 'nombre', 'ncontrobuyente', 'i.pk=t.ctipocontribuyente');
        this.addConsultaCatalogos('PROVEEDOR', consultaProveedor, null, super.llenaListaCatalogo, 'pk');

        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {
        let registroproveedor;
        let lproveedor = resp.PROVEEDOR;
        let cpersona = resp.COMPANIA[0].cpersona;
        this.lproductototal = resp.PRODUCTO;

        for (const iterator of lproveedor) {
            if (cpersona === iterator.pk.cpersona) {
                registroproveedor = iterator;
                break;
            }
        }

        if (this.estaVacio(registroproveedor)) {
            this.mostrarMensajeError('NO SE ENCUENTRA PARAMETRIZADO LA INFORMACIÓN DEL COMPRADOR: TIPO DE CONTRIBUYENTE EMPRESA');
        } else {
            this.mcampos.nproveedor = registroproveedor.mdatos.nproveedor;
            this.mcampos.ncontrobuyente = registroproveedor.mdatos.ncontrobuyente;
            this.mfiltros.ctipocontribuyentecompra = registroproveedor.ctipocontribuyente;
        }
    }

    mostrarLovImpuesto(): void {
        this.lovImpuesto.tipoimpuestofiltro = 'V';
        this.lovImpuesto.showDialog();
        this.lovImpuesto.consultar();
    }

    fijarLovImpuestoSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.cimpuesto = reg.registro.pk;
            this.registro.mdatos.nimpuesto = reg.registro.nombre;
            this.registro.mdatos.ntipoimpuesto = reg.registro.mdatos.ntipoimpuesto;
        }
    }

    mostrarLovModulo(): void {
        this.lovmodulo.mfiltrosesp.pk = ' in (13, 30, 46)';
        this.lovmodulo.consultar();
        this.lovmodulo.showDialog();
    }

    fijarLovModulo(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.cproducto = null;
            this.registro.cmodulo = reg.registro.pk;
            this.registro.mdatos.nmodulo = reg.registro.nombre;
            this.fijarListaProductoModulo(this.registro.cmodulo);
        }
    }

    fijarListaProductoModulo(cmodulo: number) {
        this.lproductos = [{ label: '...', value: null }];
        for (const item of this.lproductototal) {
            if (item.pk.cmodulo === Number(cmodulo)) {
                this.lproductos.push({ label: item.nombre, value: item.pk.cproducto });
            }
        }
    }
}
