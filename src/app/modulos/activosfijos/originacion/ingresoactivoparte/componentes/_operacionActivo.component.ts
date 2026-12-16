import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { AccionesEditarComponent } from '@cima/util/shared/componentes/accionesEditar.componente';
import { LovProveedoresComponent } from '@cima/modulos/proveedores/lov/proveedores/componentes/lov.proveedores.component';
import { OperacionInfAdicionalComponent } from './_operacionInfAdicional.component';
import { LovActivosComponent } from '@cima/modulos/activosfijos/lov/activos/componentes/lov.activos.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-ope-activo',
    templateUrl: '_operacionActivo.html',
    standalone: true,
    imports: [SharedModule, OperacionInfAdicionalComponent, LovProveedoresComponent, LovActivosComponent]
})
export class OperacionActivoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild(OperacionInfAdicionalComponent, { static: true })
    opeInfAdicional: OperacionInfAdicionalComponent;

    @ViewChild('proveedor', { static: false })
    private lovProveedor: LovProveedoresComponent;

    @ViewChild('activopadre', { static: false })
    private lovActivos: LovActivosComponent;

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

    public lmonedas: SelectItem[] = [{ label: '...', value: null }];

    public ltipoparte: SelectItem[] = [{ label: '...', value: null }];

    public activoPrincipal: any = {};

    public labelCrear = '';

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
        this.labelCrear = this.tran === 9 ? 'Crear' : 'Asociar'
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.ccatalogometododeprec = 9373;
        this.registro.ccatalogofechadeprec = 9374;
        this.registro.esactivoprincipal = false;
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
        consulta.addSubquery('TgenTipoProducto', 'nombre', 'ntipoactivopadre', 'i.pk.cmodulo=t.cmodulo and i.pk.cproducto=t.cproducto and i.pk.ctipoproducto=t.ctipoproducto');
        consulta.addSubquery('TacfTipoProducto', 'ctipoproductocampo', 'ctipoproductocampo', 'i.pk.cmodulo=t.cmodulo and i.pk.cproducto=t.cproducto and i.pk.ctipoproducto=t.ctipoproducto');

        consulta.addSubquery('TacfOperacion', 'nombre', 'nactivopadre', 'i.pk = t.coperacionpadre');
        consulta.addSubquery('TacfOperacion', 'cmoneda', 'cmonedapadre', 'i.pk = t.coperacionpadre');
        consulta.addSubquery('TacfOperacion', 'cdetallemetododeprec', 'cdetallemetododeprecpadre', 'i.pk = t.coperacionpadre');
        // consulta.addSubquery('TacfOperacion', 'cfrecuenciadeprec', 'cfrecuenciadeprecpadre', 'i.pk = t.coperacionpadre');
        consulta.addSubquery('TacfOperacion', 'mesesvidautil', 'mesesvidautilpadre', 'i.pk = t.coperacionpadre');
        consulta.addSubquery('TacfOperacion', 'observaciones', 'observacionespadre', 'i.pk = t.coperacionpadre');
        consulta.addSubquery('TacfOperacion', 'csucursal', 'csucursalpadre', 'i.pk = t.coperacionpadre');
        consulta.addSubquery('TacfOperacion', 'cagencia', 'cagenciapadre', 'i.pk = t.coperacionpadre');
        consulta.addSubquery('TacfOperacion', 'carea', 'careapadre', 'i.pk = t.coperacionpadre');
        consulta.addSubquery('TacfOperacion', 'ccargo', 'ccargopadre', 'i.pk = t.coperacionpadre');
        consulta.addSubquery('TacfOperacion', 'cpersonaproveedor', 'cpersonaproveedorpadre', 'i.pk = t.coperacionpadre');
        consulta.addSubquery('TacfOperacion', 'fcompra', 'fcomprapadre', 'i.pk = t.coperacionpadre');
        consulta.addSubquery('TacfOperacion', 'valorcompra', 'valorcomprapadre', 'i.pk = t.coperacionpadre');
        consulta.addSubquery('TacfOperacion', 'depreciacionacumulada', 'depreciacionacumuladapadre', 'i.pk = t.coperacionpadre');
        consulta.addSubquery('TacfOperacion', 'factura', 'facturapadre', 'i.pk = t.coperacionpadre');
        consulta.addSubquery('TacfOperacion', 'valoresidual', 'valoresidualpadre', 'i.pk = t.coperacionpadre');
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

    mostrarLovActivoPrincipal(): void {
        this.lovActivos.mfiltrosigual.esactivoprincipal = true;
        if (!this.lovActivos.consulto) {
            this.lovActivos.consultar();
        }
        this.lovActivos.showDialog();
    }

    fijarLovActivoPrincipal(reg: any): void {
        if (!this.estaVacio(reg.registro)) {
            this.registro.coperacionpadre = reg.registro.cope;
            this.registro.mdatos.nactivopadre = reg.registro.nombre;
            this.consultarActivoPrincipal(this.registro.coperacionpadre);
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

    consultarActivoPrincipal(coperacionpadre): any {
        this.encerarConsultaCatalogos();

        const consAct = super.crearConsulta('TacfOperacion', 'Y', 't.nombre', null, null, { pk: coperacionpadre });
        consAct.addSubquery('TgenTipoProducto', 'nombre', 'ntipoactivo', 'i.pk.cmodulo=t.cmodulo and i.pk.cproducto=t.cproducto and i.pk.ctipoproducto=t.ctipoproducto');
        consAct.addSubquery('TacfTipoProducto', 'ctipoproductocampo', 'ctipoproductocampo', 'i.pk.cmodulo=t.cmodulo and i.pk.cproducto=t.cproducto and i.pk.ctipoproducto=t.ctipoproducto');

        consAct.addSubqueryPorSentencia('select count(*) from TacfOperacionCuota c where c.pk.coperacion = t.pk and c.fproceso is null', 'numcuotasrestantes');
        consAct.cantidad = 1;
        this.addConsultaCatalogos('ACTIVOPRINCIPAL', consAct, null, this.llenarActivoPrincipal, null, this.componentehijo);

        const consultaCargo = super.crearConsulta('TacfOperacion to,  TgenCargo', 'Y', 't.pk', null, { "t.activo =": 1, "to.carea =": "t.pk.carea", "to.pk =": coperacionpadre });
        consultaCargo.cantidad = 20;
        this.addConsultaCatalogos('LISTACARGOSPARTES', consultaCargo, this.lcargos, super.llenaListaCatalogo, 'pk.ccargo');

        this.ejecutarConsultaCatalogos();
    }

    public llenarActivoPrincipal(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
        const actPrincipal = pListaResp[0];
        componentehijo.registro.ccompania = actPrincipal.ccompania;
        componentehijo.registro.mdatos.ntipoactivopadre = actPrincipal.mdatos.ntipoactivo;
        componentehijo.registro.mdatos.cmonedapadre = actPrincipal.cmoneda;
        componentehijo.registro.mdatos.cdetallemetododeprecpadre = actPrincipal.cdetallemetododeprec;
        // componentehijo.registro.mdatos.cfrecuenciadeprecpadre = actPrincipal.cfrecuenciadeprec;

        componentehijo.registro.mdatos.observacionespadre = actPrincipal.observaciones;
        componentehijo.registro.mdatos.csucursalpadre = actPrincipal.csucursal;
        componentehijo.registro.mdatos.cagenciapadre = actPrincipal.cagencia;
        componentehijo.registro.mdatos.careapadre = actPrincipal.carea;
        componentehijo.registro.mdatos.ccargopadre = actPrincipal.ccargo;
        componentehijo.registro.mdatos.cpersonaproveedorpadre = actPrincipal.cpersonaproveedor;
        componentehijo.registro.mdatos.fcomprapadre = actPrincipal.fcompra;
        componentehijo.registro.mdatos.valorcomprapadre = actPrincipal.valorcompra;
        componentehijo.registro.mdatos.depreciacionacumuladapadre = actPrincipal.depreciacionacumulada;
        componentehijo.registro.mdatos.facturapadre = actPrincipal.factura;
        componentehijo.registro.mdatos.valoresidualpadre = actPrincipal.valoresidual;
        componentehijo.registro.mdatos.mesesvidautilpadre = actPrincipal.mesesvidautil;
        componentehijo.registro.mdatos.numcuotasrestantes = actPrincipal.mdatos.numcuotasrestantes;

        componentehijo.registro.csucursal = actPrincipal.csucursal;
        componentehijo.registro.cagencia = actPrincipal.cagencia;
        componentehijo.registro.carea = actPrincipal.carea;
        componentehijo.registro.ccargo = actPrincipal.ccargo;
        componentehijo.registro.mdatos.ntipoactivo = actPrincipal.mdatos.ntipoactivo;
        componentehijo.registro.cmodulo = actPrincipal.cmodulo;
        componentehijo.registro.cproducto = actPrincipal.cproducto;
        componentehijo.registro.ctipoproducto = actPrincipal.ctipoproducto;
        componentehijo.registro.cmoneda = actPrincipal.cmoneda;
        componentehijo.registro.mdatos.ctipoproductocampo = actPrincipal.mdatos.ctipoproductocampo;

        // se llama al postquery de los campos adicionales para encerar y que se carguemn nuevamente los campos ya que esta cambiando de activo padre
        let resptmp: any = {};
        resptmp.cod = 'OK';
        resptmp[componentehijo.opeInfAdicional.alias] = null;
        this.componentehijo.opeInfAdicional.postQuery(resptmp);




        if (componentehijo.tran === 9) {
            componentehijo.registro.cdetallemetododeprec = actPrincipal.cdetallemetododeprec;
            // componentehijo.registro.cfrecuenciadeprec = actPrincipal.cfrecuenciadeprec;
            componentehijo.registro.cdetallefechadeprec = actPrincipal.cdetallefechadeprec;
            componentehijo.registro.mesesvidautil = actPrincipal.mdatos.numcuotasrestantes;
        }
        componentehijo.cambiarSucursal(componentehijo.registro.mdatos.csucursalpadre);
    }

    recalcularValorAdquisicion(): any {
        if (this.estaVacio(this.registro.mdatos.valorcomprapadre)) {
            this.mostrarMensajeError('EL ACTIVO PRINCIPAL NO TIENE VALOR DE COMPRA');
            return;
        }
        if (this.estaVacio(this.registro.mdatos.depreciacionacumuladapadre)) {
            this.mostrarMensajeError('EL ACTIVO PRINCIPAL NO TIENE DEPRECIACIÓN ACUMULADA');
            return;
        }
        this.registro.valorcompra = this.registro.valorreavaluo - (this.registro.mdatos.valorcomprapadre - this.registro.mdatos.depreciacionacumuladapadre);
    }
}
