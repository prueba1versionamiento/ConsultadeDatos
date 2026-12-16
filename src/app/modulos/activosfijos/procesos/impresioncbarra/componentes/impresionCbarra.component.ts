import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovActivosComponent } from '@cima/modulos/activosfijos/lov/activos/componentes/lov.activos.component';
import { SelectItem } from 'primeng/api';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-imp-cbarra',
    templateUrl: 'impresionCbarra.html',
    standalone: true,
    imports: [SharedModule, LovActivosComponent, JasperModule],
})
export class ImpresionCbarraComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovActivosComponent, { static: false })
    private lovActivos: LovActivosComponent;

    @ViewChild(JasperComponent, { static: false })
    public jasper: JasperComponent;

    public tipoSeleccion: SelectItem[] = [];

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];

    public lagencias: SelectItem[] = [{ label: '...', value: null }];

    public lagenciastotal: SelectItem[] = [{ label: '...', value: null }];

    public lareas: SelectItem[] = [{ label: '...', value: null }];

    public lcargos: SelectItem[] = [{ label: '...', value: null }];

    public ctipoSeleccion = 1;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TacfOperacion', 'TACFOPERACION', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);

        this.tipoSeleccion = [];
        this.tipoSeleccion.push({ label: 'Por filtros', value: 1 });
        this.tipoSeleccion.push({ label: 'Por Activo', value: 2 });
    }

    ngAfterViewInit() {
        this.consultarCatalogos();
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
        if (this.ctipoSeleccion === 1 && this.estaVacio(this.mfiltrosigual)) {
            this.mostrarMensajeError('FILTROS REQUERIDOS');
            return;
        }
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.csucursal, t.carea, t.ctipoproducto, t.nombre', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.ccompania=t.ccompania and i.pk.csucursal=t.csucursal');
        consulta.addSubquery('TgenArea', 'nombre', 'narea', 'i.pk.ccompania=t.ccompania and i.pk.carea=t.carea');
        consulta.addSubquery('TgenTipoProducto', 'nombre', 'nclase', 'i.pk.cmodulo=t.cmodulo and i.pk.cproducto=t.cproducto and i.pk.ctipoproducto=t.ctipoproducto');
        consulta.addSubquery('TacfEstatus', 'nombre', 'nestado', 'i.pk=t.cestatus');
        consulta.cantidad = 1000;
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
        this.lmantenimiento = [];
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

    public cambioTipoSeleccion() {
        this.lregistros = [];
    }

    mostrarLovActivos(): void {
        if (!this.lovActivos.consulto) {
            this.lovActivos.consultar();
        }
        this.lovActivos.showDialog();
    }

    fijarLovActivoSelec(reg: any): void {
        if (!this.estaVacio(reg.registro)) {
            if (this.existeActivo(reg.registro)) {
                setTimeout(() => {
                    this.mostrarMensajeWarn('ACTIVO YA AGREGADO');
                }, 0);
                return;
            }
            this.crearNuevo();
            this.registro.pk = reg.registro.cope;
            this.registro.mdatos.nsucursal = reg.registro.nsucursal;
            this.registro.mdatos.narea = reg.registro.narea;
            this.registro.mdatos.nclase = reg.registro.ntipo;
            this.registro.mdatos.nestado = reg.registro.nestatus;
            this.registro.nombre = reg.registro.nombre;

            this.actualizar();
        }
    }

    existeActivo(reg) {
        let existe = false;
        for (const item of this.lregistros) {
            if (item.pk === reg.cope) {
                existe = true;
                break;
            }
        }
        return existe;
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 1000;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

        const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
        consultaAgencia.cantidad = 1000;
        this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, super.llenaListaCatalogo);

        const consultaArea = super.crearConsulta('TgenArea', 'Y', 't.nombre', {}, {}, { "activo": 1 });
        consultaArea.cantidad = 1000;
        this.addConsultaCatalogos('AREA', consultaArea, this.lareas, super.llenaListaCatalogo, 'pk.carea');

        this.ejecutarConsultaCatalogos();
    }

    descargarReporte(): void {
        if (this.ctipoSeleccion === 1 && this.estaVacio(this.mfiltrosigual)) {
            this.mostrarMensajeError('FILTROS REQUERIDOS');
            return;
        }

        this.jasper.nombreReporteJasper = '13/etiquetas.jasper';
        this.jasper.nombreArchivo = 'ETIQUETAS';

        if (this.ctipoSeleccion === 1) {
            this.jasper.parametros.csucursalactivo = this.mfiltrosigual.csucursal;
            this.jasper.parametros.careaactivo = this.mfiltrosigual.carea;
            this.jasper.parametros.ccargoactivo = this.mfiltrosigual.ccargo;
            this.jasper.parametros.lcoperacion = null;
        } else {
            this.jasper.parametros.csucursalactivo = null;
            this.jasper.parametros.careaactivo = null;
            this.jasper.parametros.ccargoactivo = null;
            const lcoperacion = this.obtenerOperacionses();
            if (lcoperacion.length <= 0) {
                this.mostrarMensajeError('ACTIVOS REQUERIDOS');
                return;
            }
            this.jasper.parametros.lcoperacion = lcoperacion;
        }

        this.jasper.generaReporteCore();
    }
    obtenerOperacionses(): Array<string> {
        const lcoperacion = [];
        for (const reg of this.lregistros) {
            lcoperacion.push(reg.pk);
        }
        return lcoperacion;
    }

    consultarCargos(): any {
        this.mfiltrosigual.ccargo = null;
        this.encerarConsultaCatalogos();
        const consultaCargo = super.crearConsulta('TgenCargo', 'Y', 't.pk', null, { "t.activo =": 1, "t.pk.carea =": this.mfiltrosigual.carea });
        consultaCargo.cantidad = 1000;
        this.addConsultaCatalogos('CARGOS', consultaCargo, this.lcargos, super.llenaListaCatalogo, 'pk.ccargo');
        this.ejecutarConsultaCatalogos();
    }

}
