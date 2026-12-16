import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovPaisesComponent } from '@cima/modulos/generales/lov/paises/componentes/lov.paises.component';
import { LovProvinciasComponent } from '@cima/modulos/generales/lov/provincias/componentes/lov.provincias.component';
import { LovCantonesComponent } from '@cima/modulos/generales/lov/cantones/componentes/lov.cantones.component';
import { LovParroquiasComponent } from '@cima/modulos/generales/lov/parroquias/componentes/lov.parroquias.component';
import { LovAgenciasComponent } from '@cima/modulos/generales/lov/oficinas/componentes/lov.agencias.component';
import { PuntoEmisionComponent } from './_puntoEmision.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-tributario-establecimientos',
    templateUrl: 'establecimientos.html',
    standalone: true,
    imports: [SharedModule, LovAgenciasComponent, PuntoEmisionComponent]
})
export class EstablecimientosComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovAgenciasComponent, { static: false })
    private lovagencias: LovAgenciasComponent;

    @ViewChild(LovPaisesComponent, { static: false })
    private lovPaises: LovPaisesComponent;

    @ViewChild(LovProvinciasComponent, { static: false })
    private lovProvincias: LovProvinciasComponent;

    @ViewChild(LovCantonesComponent, { static: false })
    private lovCantones: LovCantonesComponent;

    @ViewChild(LovParroquiasComponent, { static: false })
    private lovParroquias: LovParroquiasComponent;

    @ViewChild(PuntoEmisionComponent, { static: false })
    puntoEmision: PuntoEmisionComponent;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TgenAgencia', 'ESTABLECIMIENTOAGENCIA', true, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
        // this.verificaValidacionForm = false;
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

    public habilitarEdicion(): boolean {
        if (this.estaVacio(this.mfiltros.pk_cagencia)) {
            this.mostrarMensajeError('AGENCIA REQUERIDA');
            return false;
        }
        return super.habilitarEdicion();
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();

        const consPuntoEmision = this.puntoEmision.crearDtoConsulta();
        this.addConsultaPorAlias(this.puntoEmision.alias, consPuntoEmision);

        const consulta = super.crearConsulta(this.entityBean, 'N', 't.nombre', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.csucursal = t.pk.csucursal and i.pk.ccompania = t.pk.ccompania');
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.ccompania = t.pk.ccompania and i.pk.cpersona = t.cpersonajefe');

        consulta.addSubquery('TgenPais', 'nombre', 'npais', 'i.pk = t.cpais ');
        consulta.addSubquery('TgenProvincia', 'nombre', 'nprovincia', 'i.pk.cpais = t.cpais and i.pk.cpprovincia = t.cpprovincia ');
        consulta.addSubquery('TgenCanton', 'nombre', 'ncanton', 'i.pk.cpais = t.cpais and i.pk.cpprovincia=t.cpprovincia and i.pk.ccanton=t.ccanton');
        consulta.addSubquery('TgenParroquia', 'nombre', 'nparroquia', 'i.pk.cpais = t.cpais and i.pk.cpprovincia=t.cpprovincia and i.pk.ccanton=t.ccanton and i.pk.cparroquia = t.cparroquia ');

        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
        this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.puntoEmision.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        this.puntoEmision.postQuery(resp);
    }

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = [];

        super.addMantenimientoPorAlias(this.alias, this.getMantenimiento(1));
        super.addMantenimientoPorAlias(this.puntoEmision.alias, this.puntoEmision.getMantenimiento(2));
        // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
        super.grabar();
    }

    validaGrabar() {
        return super.validaGrabar();
    }

    public postCommit(resp: any) {
        this.postCommitEntityBean(resp, this.getDtoMantenimiento(this.alias));
        this.puntoEmision.postCommitEntityBean(resp, this.getDtoMantenimiento(this.puntoEmision.alias));
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 30;
        this.addConsultaCatalogos('SUCURSALES', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

        this.ejecutarConsultaCatalogos();
    }

    mostrarLovAgencia() {
        if (!this.lovagencias.consulto) {
            this.lovagencias.consultar();
        }
        this.lovagencias.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovAgencias(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltros.pk_csucursal = reg.registro.pk.csucursal;
            this.mfiltros.pk_cagencia = reg.registro.pk.cagencia;

            this.puntoEmision.mfiltros.pk_csucursal = reg.registro.pk.csucursal;
            this.puntoEmision.mfiltros.pk_cagencia = reg.registro.pk.cagencia;

            this.mcampos.nsucursal = reg.registro.mdatos.nsucursal;
            this.mcampos.nagencia = reg.registro.nombre;
            this.consultar();

        }
    }
}
