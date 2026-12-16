import { SelectItem } from 'primeng/api';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPuntoEmisionComponent } from '@cima/modulos/tributario/lov/puntoemision/componentes/lov.puntoEmision.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-secuencia-comprobante',
    templateUrl: 'secuenciaComprobante.html',
    standalone: true,
    imports: [SharedModule, LovPuntoEmisionComponent]
})
export class SecuenciaComprobanteComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPuntoEmisionComponent, { static: true })
    lovpuntoemision: LovPuntoEmisionComponent;

    public ltipocomprobante: any = [{ label: '...', value: null }];

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TtrbSecuenciaComprobante', 'TTRBSECUENCIACOMPROBANTE', false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
        this.consultarCatalogos();
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;;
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

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.ctipocomprobante, t.pk.csucursal, t.pk.numpuntoemision', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TtrbTipoComprobante', 'nombre', 'ntipocomprobante', 'i.pk = t.pk.ctipocomprobante');
        consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.ccompania = t.pk.ccompania and i.pk.csucursal = t.pk.csucursal');
        consulta.addSubquery('TgenAgencia', 'cestablecimiento', 'cestablecimiento', 'i.pk.ccompania = t.pk.ccompania and i.pk.csucursal = t.pk.csucursal and i.pk.cagencia = t.pk.cagencia');

        consulta.cantidad = 80;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
        this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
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

    mostrarLovPuntoEmision() {
        if (!this.lovpuntoemision.consulto) {
            this.lovpuntoemision.consultar();
        }
        this.lovpuntoemision.showDialog();
    }


    fijarLovLovPuntoEmision(reg: any) {
        if (reg.registro !== undefined) {
            this.registro.pk.ccompania = reg.registro.pk.ccompania;
            this.registro.pk.csucursal = reg.registro.pk.csucursal;
            this.registro.pk.cagencia = reg.registro.pk.cagencia;
            this.registro.pk.numpuntoemision = reg.registro.pk.numpuntoemision;

            this.registro.mdatos.nsucursal = reg.registro.mdatos.nsucursal;
            this.registro.mdatos.cestablecimiento = reg.registro.mdatos.cestablecimiento;
        }
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consTipoProducto = super.crearConsulta('TtrbTipoComprobante', 'Y', 't.nombre', { eselectronico: true }, null, null);
        consTipoProducto.cantidad = 40;
        this.addConsultaCatalogos('TIPOCOMPROBANTE', consTipoProducto, this.ltipocomprobante, super.llenaListaCatalogo, 'pk');

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.pk.csucursal', {}, {});
        consultaSucursal.cantidad = 1000;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

        this.ejecutarConsultaCatalogos();
    }
}