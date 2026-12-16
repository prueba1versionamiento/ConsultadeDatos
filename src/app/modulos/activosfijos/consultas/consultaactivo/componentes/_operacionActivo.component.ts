import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { AccionesEditarComponent } from '@cima/util/shared/componentes/accionesEditar.componente';
import { OperacionInfAdicionalComponent } from '@cima/modulos/activosfijos/originacion/aprobacionactivo/componentes/_operacionInfAdicional.component';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-ope-activo',
    templateUrl: '_operacionActivo.html',
    standalone: true,
    imports: [SharedModule, OperacionInfAdicionalComponent]
})
export class OperacionActivoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild(OperacionInfAdicionalComponent, { static: true })
    opeInfAdicional: OperacionInfAdicionalComponent;

    @ViewChild(AccionesEditarComponent, { static: false })
    public accionesEditar: AccionesEditarComponent;


    public lmetodosdepreciacion: SelectItem[] = [{ label: '...', value: null }];

    public ltipofechadepreciacion: SelectItem[] = [{ label: '...', value: null }];

    public lfrecuencia: SelectItem[] = [{ label: '...', value: null }];

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];

    public lagencias: SelectItem[] = [{ label: '...', value: null }];

    public lagenciastotal: SelectItem[] = [{ label: '...', value: null }];

    public lareas: SelectItem[] = [{ label: '...', value: null }];

    public lcargos: SelectItem[] = [{ label: '...', value: null }];

    public lcargosFiltrado: SelectItem[] = [{ label: '...', value: null }];

    public lmonedas: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TacfOperacion', 'TACFOPERACION', true, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init();
    }

    ngAfterViewInit() {
        this.mcampos.camposfecha.fcompra = null;
        this.mcampos.camposfecha.finiciodepreciacion = null;
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.ccatalogometododeprec = 9373;
        this.registro.ccatalogofechadeprec = 9374;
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
        const consulta = super.crearConsulta(this.entityBean, 'N', 't.nombre', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TgenTipoProducto', 'nombre', 'ntipoactivo', 'i.pk.cmodulo=t.cmodulo and i.pk.cproducto=t.cproducto and i.pk.ctipoproducto=t.ctipoproducto');
        consulta.addSubquery('TacfEstatus', 'nombre', 'nestatus', 'i.pk=t.cestatus');
        consulta.addSubqueryPorSentencia('select p.nombre from TperPersonaDetalle p where (p.pk.ccompania, p.pk.cpersona) = (select a.ccompania, a.cpersonaasignada from TacfOperacionAsignacion a where a.pk=t.casignacion)', 'nasignado');
        consulta.addSubquery('TacfTipoProducto', 'ctipoproductocampo', 'ctipoproductocampo', 'i.pk.cmodulo = t.pk.cmodulo and i.pk.cproducto = t.pk.cproducto and i.pk.ctipoproducto = t.pk.ctipoproducto');
        consulta.addSubquery('TacfTipoProducto', 'esbieninmueble', 'esbieninmueble', 'i.pk.cmodulo=t.cmodulo and i.pk.cproducto=t.cproducto and i.pk.ctipoproducto=t.ctipoproducto');

        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    public postQuery(resp: any) {
        if (resp.cod === 'OK') {
            this.registro.carea = resp.TACFOPERACION.carea;
            this.registro.ccargo = resp.TACFOPERACION.ccargo;
            this.filtrarCargo(this.registro.carea);
        }
        super.postQueryEntityBean(resp);
        this.cambiarSucursal(this.registro.csucursal);
    }

    grabar(): void {
        this.actualizar();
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
        if (resp.cod === 'OK' && this.tran === 12) {
            this.mcampos.valorventaconiva = resp.VALORCONIVA;
            this.mcampos.iva = resp.IVA;
            this.mcampos.depacumulada = resp.DEPACUMULADA;
            this.mcampos.utilidad = resp.UTILIDAD;
            this.mcampos.perdida = resp.PERDIDA;
        }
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

    cambiaTipoFecha() {
        if (this.registro.cdetallefechadeprec === 'FC') {
            this.registro.finiciodepreciacion = null;
            this.registro.mdatos.finiciodepreciacion = null;
        }
    }

    filtrarCargo(carea) {
        this.lcargosFiltrado = this.lcargos.filter(item => item.value && item.value.carea === carea)
            .map(item => ({
                label: item.label,
                value: item.value.ccargo
            }));
    }
}
