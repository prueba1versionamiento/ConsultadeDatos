import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovTipoGastoDiferidoComponent } from '@cima/modulos/gastosdiferidos/lov/tipogastodiferido/componentes/lov.tipoGastoDiferido.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { AccionesEditarComponent } from '@cima/util/shared/componentes/accionesEditar.componente';
import { LovProveedoresComponent } from '@cima/modulos/proveedores/lov/proveedores/componentes/lov.proveedores.component';
import { OperacionInfAdicionalComponent } from './_operacionInfAdicional.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-ope-activo',
    templateUrl: '_operacionGastoDiferido.html',
    standalone: true,
    imports: [SharedModule, OperacionInfAdicionalComponent, LovTipoGastoDiferidoComponent, LovProveedoresComponent]
})
export class OperacionGastoDiferidoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild(OperacionInfAdicionalComponent, { static: true })
    opeInfAdicional: OperacionInfAdicionalComponent;

    @ViewChild(LovTipoGastoDiferidoComponent, { static: false })
    private lovtipoactivo: LovTipoGastoDiferidoComponent;

    @ViewChild('proveedor', { static: false })
    private lovProveedor: LovProveedoresComponent;

    @ViewChild('responsable', { static: false })
    private lovResponsable: LovPersonasComponent;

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

    public lventanilla: SelectItem[] = [{ label: '...', value: null }];

    public lventanillatotal: SelectItem[] = [{ label: '...', value: null }];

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
        consulta.addSubquery('TgadTipoProducto', 'ctipoproductocampo', 'ctipoproductocampo', 'i.pk.cmodulo=t.cmodulo and i.pk.cproducto=t.cproducto and i.pk.ctipoproducto=t.ctipoproducto');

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
    }

    mostrarLovTipoActivo(): void {
        if (!this.lovtipoactivo.consulto) {
            this.lovtipoactivo.consultar();
        }
        this.lovtipoactivo.showDialog();
    }

    fijarLovTipoActivo(reg: any): void {
        if (!this.estaVacio(reg.registro)) {
            this.registro.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
            this.registro.cmodulo = reg.registro.pk.cmodulo;
            this.registro.cproducto = reg.registro.pk.cproducto;
            this.registro.ctipoproducto = reg.registro.pk.ctipoproducto;

            this.registro.mdatos.ntipoactivo = reg.registro.nombre;
            this.registro.mesesvidautil = reg.registro.mdatos.mesesvidautil;
            // this.registro.cfrecuenciadeprec = reg.registro.mdatos.cfrecuenciadeprec;
            this.registro.cdetallemetododeprec = reg.registro.mdatos.cdetallemetododeprec;
            this.registro.cdetallefechadeprec = reg.registro.mdatos.cdetallefechadeprec;

            this.opeInfAdicional.mcampos.cmodulo = reg.registro.pk.cmodulo;
            this.opeInfAdicional.mcampos.cproducto = reg.registro.pk.cproducto;
            this.opeInfAdicional.mcampos.ctipoproducto = reg.registro.pk.ctipoproducto;
            this.opeInfAdicional.mcampos.ctipoproductocampo = reg.registro.mdatos.ctipoproductocampo;

            this.opeInfAdicional.consultarCampos();
        }
    }

    mostrarLovProveedor(): void {
        this.lovProveedor.rqConsulta.mdatos.isProveedor = true;
        this.lovProveedor.showDialog();
    }

    fijarLovProveedor(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.mdatos.nproveedor = reg.registro.nombre;
            this.registro.cpersonaproveedor = reg.registro.cpersona;
        }
    }

    mostrarLovResponsable(): void {
        this.lovResponsable.showDialog();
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
        this.filtrarVentanilla(csucursal, this.lagencias[1].value);
    }

    cambiaTipoFecha() {
        if (this.registro.cdetallefechadeprec === 'FC') {
            this.registro.finiciodepreciacion = null;
            this.registro.mdatos.finiciodepreciacion = null;
        }
    }

    public cambiarVentanilla(cagencia: any) {
        this.registro.cventanillaextension = null;
        if (this.estaVacio(cagencia)) {
            this.registro.cagencia = null;
            return;
        }
        this.filtrarVentanilla(Number(this.registro.csucursal), Number(cagencia));
    }

    filtrarVentanilla(csucursal: any, cagencia: any) {
        this.lventanilla = [];
        this.lventanilla.push({ label: '...', value: null });
        for (const i in this.lventanillatotal) {
            if (this.lventanillatotal.hasOwnProperty(i)) {
                const reg: any = this.lventanillatotal[i];
                if (reg !== undefined && reg.value !== '' && reg.value !== null && reg.value.csucursal === Number(csucursal) && reg.value.cagencia === Number(cagencia)) {
                    this.lventanilla.push({ label: reg.label, value: reg.value.cventanillaextension });
                }
            }
        }
        this.registro.cventanillaextension = null;
    }
}
