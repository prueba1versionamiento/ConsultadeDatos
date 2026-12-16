import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { SelectItem } from 'primeng/api';

@Component({
    selector: 'app-ope-activo',
    templateUrl: '_operacionActivo.html',
    standalone: true,
    imports: [SharedModule]
})
export class OperacionActivoComponent extends BaseComponent implements OnInit {

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];

    public lagencias: SelectItem[] = [{ label: '...', value: null }];

    public lagenciastotal: SelectItem[] = [{ label: '...', value: null }];

    public lareas: SelectItem[] = [{ label: '...', value: null }];

    public lcargos: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TacfOperacion', 'TACFOPERACION', true, false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init();
    }

    crearNuevo() {
        super.crearNuevo();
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
        const consulta = super.crearConsulta(this.entityBean, 'N', 't.nombre', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TgenTipoProducto', 'nombre', 'ntipoactivo', 'i.pk.cmodulo=t.cmodulo and i.pk.cproducto=t.cproducto and i.pk.ctipoproducto=t.ctipoproducto');
        consulta.addSubquery('TacfEstatus', 'nombre', 'nestatus', 'i.pk=t.cestatus');
        consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.csucursal = t.csucursal and i.pk.ccompania = t.ccompania');
        consulta.addSubquery('TgenAgencia', 'nombre', 'nagencia', 'i.pk.cagencia = t.cagencia and i.pk.csucursal = t.csucursal and i.pk.ccompania = t.ccompania');
        consulta.addSubquery('TgenArea', 'nombre', 'narea', 'i.pk.carea = t.carea and i.pk.ccompania = t.ccompania');
        consulta.addSubquery('TgenCargo', 'nombre', 'ncargo', 'i.pk.carea = t.carea and i.pk.ccargo = t.ccargo and i.pk.ccompania = t.ccompania');
        consulta.addSubqueryPorSentencia('select p.nombre from TperPersonaDetalle p where (p.pk.ccompania, p.pk.cpersona) = (select a.ccompania, a.cpersonaasignada from TacfOperacionAsignacion a where a.pk=t.casignacion)', 'nasignado');

        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        this.cambiarSucursal(this.lsucursales[0].value);
        this.mcampos.carea = this.registro.carea;
    }

    grabar(): void {
    }


    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public cambiarSucursal(csucursal: any) {
        if (this.estaVacio(csucursal)) {
            this.registro.csucursal = null;
            return;
        }
        this.fijarListaAgencias(Number(csucursal));
    }

    fijarListaAgencias(csucursal: any) {
        this.lagencias = [];
        this.lagencias.push({ label: '...', value: null });
        for (const i in this.lagenciastotal) {
            if (this.lagenciastotal.hasOwnProperty(i)) {
                const reg: any = this.lagenciastotal[i];
                if (reg !== undefined && reg.value !== '' && reg.value !== null && reg.value.csucursal === Number(csucursal)) {
                    this.lagencias.push({ label: reg.label, value: reg.value.cagencia });
                }
            }
        }
        this.registro.cagencia = this.lagencias[1].value;
    }

    consultarCargos(): any {
        this.encerarConsultaCatalogos();
        const consultaCargo = super.crearConsulta('TgenCargo', 'Y', 't.pk', null, { "t.activo =": 1, "t.pk.carea =": this.mcampos.careadestino });
        consultaCargo.cantidad = 20;
        this.addConsultaCatalogos('LISTACARGOS', consultaCargo, this.lcargos, super.llenaListaCatalogo, 'pk.ccargo');
        this.ejecutarConsultaCatalogos();
    }
}
