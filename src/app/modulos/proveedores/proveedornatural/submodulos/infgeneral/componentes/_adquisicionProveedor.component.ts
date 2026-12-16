import { SelectItem } from 'primeng/api';
import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { LovActividadEconomicaComponent } from '@cima/modulos/generales/lov/actividadeconomica/componentes/lov.actividadEconomica.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovTipoContribuyenteComponent } from '@cima/modulos/compras/lov/tipocontribuyente/componentes/lov.tipoContribuyente.component';
import { LovCuentasContablesComponent } from '@cima/modulos/contabilidad/lov/cuentascontables/componentes/lov.cuentasContables.component';

@Component({
    selector: 'app-adquisicion-proveedor',
    template: ` <app-lov-act-economica #actEconomicaNivelSeis (eventoCliente)=fijarLovActividadNivelSeis($event)></app-lov-act-economica>
                <app-lov-tipo-contribuyente #lovTipoContribuyente (eventoCliente)=fijarLovTipoContribSelec($event)></app-lov-tipo-contribuyente>
                <app-lov-cuentas-contables #lovctacxp (eventoCuentaContable)="fijarLovCxp($event)"></app-lov-cuentas-contables>
                <app-lov-cuentas-contables #lovctacxcanticipo (eventoCuentaContable)="fijarLovCxcAnticipo($event)"></app-lov-cuentas-contables>`,
    standalone: true,
    imports: [LovActividadEconomicaComponent, LovTipoContribuyenteComponent, LovCuentasContablesComponent]
})
export class AdquisicionProveedorComponent extends BaseComponent implements OnInit, AfterViewInit {


    @ViewChild('actEconomicaNivelSeis', { static: false })
    public actEconomicaNivelSeis: LovActividadEconomicaComponent;

    @ViewChild('lovTipoContribuyente', { static: false })
    public lovTipoContribuyente: LovTipoContribuyenteComponent;

    @ViewChild('lovctacxp', { static: true })
    private lovctacxp: LovCuentasContablesComponent;

    @ViewChild('lovctacxcanticipo', { static: true })
    private lovctacxcanticipo: LovCuentasContablesComponent;

    @Input()
    natural: BaseComponent;

    @Input()
    detalle: BaseComponent;

    editarcelular = false;

    editaremail = false;

    editarnombres = false;

    public ltipocontribuyente: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TtrbContribuyente', 'PROVEEDOR', true)
    }

    ngOnInit(): void {
        this.componentehijo = this;
        super.init();
    }

    ngAfterViewInit(): void {
        this.validaCambioDatos();
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.activo = true;
        this.registro.esproveedor = true;
    }

    actualizar() {
        if (!this.registro.esproveedor) {
            this.registro.esproveedor = true;
        }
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

    // Inicia CONSULTA *********************
    consultar() {
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'N', 't.pk.cpersona', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TtrbTipoContribuyente', 'nombre', 'ncontribuyente', 'i.pk = t.ctipocontribuyente');
        consulta.addSubquery('TtrbTipoRegimen', 'nombre', 'ntiporegimen', 'i.pk = (select ctiporegimen from TtrbTipoContribuyente tc where tc.pk = t.ctipocontribuyente) ');
        consulta.addSubquery('TtrbTipoContribuyente', 'esagenteretencion', 'esagenteretencion', 'i.pk = t.ctipocontribuyente');

        consulta.addSubquery('TtrbTipoContribuyente', 'esobligadocontab', 'obligadollevarcontab', 'i.pk = t.ctipocontribuyente');
        consulta.addSubquery('TtrbTipoContribuyente', 'leyendaobligadocontab', 'leyendaobligadocontab', 'i.pk = t.ctipocontribuyente');
        consulta.addSubquery('TtrbTipoContribuyente', 'etiquetaagenteretencion', 'etiquetaagenteretencion', 'i.pk = t.ctipocontribuyente');
        consulta.addSubquery('TtrbTipoContribuyente', 'leyendaagenteretencion', 'leyendaagenteretencion', 'i.pk = t.ctipocontribuyente');
        consulta.addSubquery('TtrbTipoContribuyente', 'leyendaregimen', 'leyendaregimen', 'i.pk = t.ctipocontribuyente');
        consulta.addSubquery('TtrbTipoContribuyente', 'etiquetaregimen', 'etiquetaregimen', 'i.pk = t.ctipocontribuyente');
        consulta.addSubquery('TtrbTipoContribuyente', 'escontribuyenteespecial', 'escontribuyenteespecial', 'i.pk = t.ctipocontribuyente');
        consulta.addSubquery('TtrbTipoContribuyente', 'leyendacontribuyenteespecial', 'leyendacontribuyenteespecial', 'i.pk = t.ctipocontribuyente');
        consulta.addSubquery('TtrbTipoContribuyente', 'esliqcompra', 'esliqcompra', 'i.pk = t.ctipocontribuyente');

        consulta.addSubquery('TconCatalogo', 'nombre', 'ncuentacxp', 'i.pk.ccompania=t.pk.ccompania and i.pk.ccuenta = t.ccuentacxp');
        consulta.addSubquery('TconCatalogo', 'nombre', 'ncuentacxcanticipo', 'i.pk.ccompania=t.pk.ccompania and i.pk.ccuenta = t.ccuentacxcanticipo');
        consulta.addSubquery('TgenActEconomica', 'nombre', 'nactividadnivelseis', 'i.pk=t.cactividadeconomica');

        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
        this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);

        if (resp.PROVEEDOR != undefined && resp.PROVEEDOR != null) {
            this.mcampos.cactividadnivelseis = resp.PROVEEDOR.cactividadeconomica;
            this.mcampos.nactividadnivelseis = resp.PROVEEDOR.mdatos.nactividadnivelseis;
        }

        this.validaCambioDatos();
    }

    validaCambioDatos() {
        this.editaremail = false;
        this.editarcelular = false;
        this.editarnombres = false;

        if (this.estaVacio(this.detalle.registro.email)) {
            this.editaremail = true;
        }
        if (this.estaVacio(this.detalle.registro.celular)) {
            this.editarcelular = true;
        }
        if (this.estaVacio(this.natural.registro.apellidopaterno)) {
            this.editarnombres = true;
        }
    }

    grabar(): void {
        this.actualizar();
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    validaGrabar() {
        return super.validaGrabar('NO HA REALIZADO LA VALIDACIÓN DEL FORMULARIO[INFORMACION GENERAL]');
    }

    public postCommit(resp: any, dtoext = null) {
        super.postCommitEntityBean(resp, dtoext);

        if (resp.cod == 'OK') {
            this.validaCambioDatos();
        }
    }

    /**Muestra lov de actividad nivel seis */
    public mostrarLovActividadNivelSeis() {
        this.limpiarMensajes();
        this.actEconomicaNivelSeis.nivelActividad = 1; // Nivel 1 en adelante de la actividad económica
        this.actEconomicaNivelSeis.consultar();
        this.actEconomicaNivelSeis.showDialog();
    }

    /**Retorno de lov de actividad nivel seis */
    public fijarLovActividadNivelSeis(reg: any) {
        if (reg.registro !== undefined) {
            this.registro.cactividadeconomica = reg.registro.pk;
            this.registro.actividadeconomica = reg.registro.nombre;
            this.mcampos.cactividadnivelseis = reg.registro.pk;
            this.mcampos.nactividadnivelseis = reg.registro.nombre;
        }
    }

    mostrarLovTipoContribuyente(): void {
        this.lovTipoContribuyente.consultar();
        this.lovTipoContribuyente.showDialog();
    }

    fijarLovTipoContribSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.ctipocontribuyente = reg.registro.pk;
            this.registro.mdatos.ncontribuyente = reg.registro.nombre;
            this.registro.mdatos.ntiporegimen = reg.registro.mdatos.nregimen;
            this.registro.mdatos.esagenteretencion = reg.registro.esagenteretencion;

            this.registro.mdatos.obligadollevarcontab = reg.registro.esobligadocontab;
            this.registro.mdatos.leyendaobligadocontab = reg.registro.leyendaobligadocontab;
            this.registro.mdatos.etiquetaagenteretencion = reg.registro.etiquetaagenteretencion;
            this.registro.mdatos.leyendaagenteretencion = reg.registro.leyendaagenteretencion;
            this.registro.mdatos.etiquetaregimen = reg.registro.etiquetaregimen;
            this.registro.mdatos.leyendaregimen = reg.registro.leyendaregimen;
            this.registro.mdatos.escontribuyenteespecial = reg.registro.escontribuyenteespecial;
            this.registro.mdatos.leyendacontribuyenteespecial = reg.registro.leyendacontribuyenteespecial;
            this.registro.mdatos.esliqcompra = reg.registro.esliqcompra;
        }
    }

    mostrarLovCxp(): void {
        this.lovctacxp.mfiltros.movimiento = true;
        this.lovctacxp.consultar();
        this.lovctacxp.showDialog();
    }

    fijarLovCxp(reg: any): void {
        this.registro.ccuentacxp = reg.registro.pk.ccuenta;
        this.registro.mdatos.ncuentacxp = reg.registro.nombre;
    }

    mostrarLovCxcAnticipo(): void {
        this.lovctacxcanticipo.mfiltros.movimiento = true;
        this.lovctacxcanticipo.consultar();
        this.lovctacxcanticipo.showDialog();
    }

    fijarLovCxcAnticipo(reg: any): void {
        this.registro.ccuentacxcanticipo = reg.registro.pk.ccuenta;
        this.registro.mdatos.ncuentacxcanticipo = reg.registro.nombre;
    }

    cambiaRazonSocial() {
        if (!this.natural.registro.esnuevo && !this.editarnombres) {
            return;
        }

        this.natural.registro.apellidopaterno = "";
        this.natural.registro.apellidomaterno = "";
        this.natural.registro.primernombre = "";
        this.natural.registro.segundonombre = "";

        let razonsocial: string = this.registro.razonsocial;
        if (this.estaVacio(razonsocial)) {
            return;
        }

        razonsocial = razonsocial.trim();
        this.registro.razonsocial = razonsocial;

        let rzarray = razonsocial.split(" ");
        let apellido1 = "";
        let apellido2 = "";
        let nombre1 = "";
        let nombre2 = "";

        if (rzarray.length >= 1) {
            apellido1 = rzarray[0];
        }
        if (rzarray.length >= 2) {
            apellido2 = rzarray[1];
        }
        if (rzarray.length >= 3) {
            nombre1 = rzarray[2];
        }
        if (rzarray.length >= 4) {
            nombre2 = rzarray[3];
        }
        if (rzarray.length > 4) {
            for (let i = 4; i < rzarray.length; i++) {
                const element = rzarray[i];
                nombre2 += element
            }
        }

        this.natural.registro.apellidopaterno = apellido1;
        this.natural.registro.apellidomaterno = apellido2;
        this.natural.registro.primernombre = nombre1;
        this.natural.registro.segundonombre = nombre2;
    }
}
