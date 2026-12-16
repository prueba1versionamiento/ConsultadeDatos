import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { AccionesEditarComponent } from '@cima/util/shared/componentes/accionesEditar.componente';
import { OperacionInfAdicionalGadComponent } from './_operacionInfAdicionalGad.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-ope-activo',
    templateUrl: '_operacionGadActivo.html',
    standalone: true,
    imports: [SharedModule, OperacionInfAdicionalGadComponent]
})
export class OperacionGadActivoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild(OperacionInfAdicionalGadComponent, { static: true })
    opeInfAdicional: OperacionInfAdicionalGadComponent;

    @ViewChild(AccionesEditarComponent, { static: false })
    public accionesEditar: AccionesEditarComponent;


    public lmetodosdepreciacion: SelectItem[] = [{ label: '...', value: null }];

    public ltipofechadepreciacion: SelectItem[] = [{ label: '...', value: null }];

    public lfrecuencia: SelectItem[] = [{ label: '...', value: null }];

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];

    public lagencias: SelectItem[] = [{ label: '...', value: null }];

    public lagenciastotal: SelectItem[] = [{ label: '...', value: null }];

    public lareas: SelectItem[] = [{ label: '...', value: null }];

    public lmonedas: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TgadOperacion', 'TGADOPERACION', true, false);
    }

    ngOnInit() {
        this.componentehijo = this;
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
        consulta.addSubquery('TgadEstatus', 'nombre', 'nestatus', 'i.pk=t.cestatus');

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
            this.mcampos.iva = resp.IVA;
            this.mcampos.depacumulada = resp.DEPACUMULADA;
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
}
