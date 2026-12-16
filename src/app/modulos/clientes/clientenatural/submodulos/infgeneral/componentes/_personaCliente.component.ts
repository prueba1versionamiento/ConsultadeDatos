import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovTipoContribuyenteComponent } from '@cima/modulos/tributario/lov/tipocontribuyente/componentes/lov.tipoContribuyente.component';
import { LovCuentasContablesComponent } from '@cima/modulos/contabilidad/lov/cuentascontables/componentes/lov.cuentasContables.component';

@Component({
    selector: 'app-persona-cliente',
    template: `<app-lov-tipo-contribuyente #lovTipoContribuyente (eventoCliente)=fijarLovTipoContribSelec($event)></app-lov-tipo-contribuyente>
               <app-lov-cuentas-contables #lovctacxc (eventoCuentaContable)="fijarLovCxc($event)"></app-lov-cuentas-contables>`,
    standalone: true,
    imports: [LovTipoContribuyenteComponent, LovCuentasContablesComponent]
})
export class PersonaClienteComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('lovTipoContribuyente', { static: false })
    public lovTipoContribuyente: LovTipoContribuyenteComponent;

    @ViewChild('lovctacxc', { static: true })
    private lovctacxc: LovCuentasContablesComponent;

    @Input()
    detalle: BaseComponent;

    editarcelular = false;

    editaremail = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TtrbContribuyente', 'CLIENTE', true)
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
        this.registro.escliente = true;
    }

    actualizar() {
        if (!this.registro.escliente) {
            this.registro.escliente = true;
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

    consultar() {
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'N', 't.pk.cpersona', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TtrbTipoContribuyente', 'nombre', 'ncontribuyente', 'i.pk = t.ctipocontribuyente');
        consulta.addSubquery('TtrbTipoRegimen', 'nombre', 'ntiporegimen', 'i.pk = (select ctiporegimen from TtrbTipoContribuyente tc where tc.pk = t.ctipocontribuyente) ');

        consulta.addSubquery('TtrbTipoContribuyente', 'esobligadocontab', 'obligadollevarcontab', 'i.pk = t.ctipocontribuyente');
        consulta.addSubquery('TtrbTipoContribuyente', 'escontribuyenteespecial', 'escontribuyenteespecial', 'i.pk = t.ctipocontribuyente');
        consulta.addSubquery('TtrbTipoContribuyente', 'esliqcompra', 'esliqcompra', 'i.pk = t.ctipocontribuyente');

        consulta.addSubquery('TconCatalogo', 'nombre', 'ncuentacxc', 'i.pk.ccompania=t.pk.ccompania and i.pk.ccuenta = t.ccuentacxc');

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

        this.validaCambioDatos();
    }

    validaCambioDatos() {
        this.editaremail = false;
        this.editarcelular = false;

        if (this.estaVacio(this.detalle.registro.email)) {
            this.editaremail = true;
        }
        if (this.estaVacio(this.detalle.registro.celular)) {
            this.editarcelular = true;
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

    mostrarLovTipoContribuyente(): void {
        if (!this.lovTipoContribuyente.consulto) {
            this.lovTipoContribuyente.consultar();
        }
        this.lovTipoContribuyente.showDialog();
    }

    fijarLovTipoContribSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.ctipocontribuyente = reg.registro.pk;
            this.registro.mdatos.ncontribuyente = reg.registro.nombre;
            this.registro.mdatos.ntiporegimen = reg.registro.mdatos.nregimen;

            this.registro.mdatos.obligadollevarcontab = reg.registro.esobligadocontab;
            this.registro.mdatos.escontribuyenteespecial = reg.registro.escontribuyenteespecial;
            this.registro.mdatos.esliqcompra = reg.registro.esliqcompra;
        }
    }

    mostrarLovCxc(): void {
        this.lovctacxc.mfiltros.movimiento = true;
        this.lovctacxc.consultar();
        this.lovctacxc.showDialog();
    }

    fijarLovCxc(reg: any): void {
        this.registro.ccuentacxc = reg.registro.pk.ccuenta;
        this.registro.mdatos.ncuentacxc = reg.registro.nombre;
    }

    encerarCxc(): void {
        this.registro.ccuentacxc = null;
        this.registro.mdatos.ncuentacxc = null;
    }


    // cambiaRazonSocial() {
    //     if (!this.natural.registro.esnuevo && !this.editarnombres) {
    //         return;
    //     }

    //     this.natural.registro.apellidopaterno = "";
    //     this.natural.registro.apellidomaterno = "";
    //     this.natural.registro.primernombre = "";
    //     this.natural.registro.segundonombre = "";

    //     let razonsocial: string = this.registro.razonsocial;
    //     if (this.estaVacio(razonsocial)) {
    //         return;
    //     }

    //     razonsocial = razonsocial.trim();
    //     this.registro.razonsocial = razonsocial;

    //     let rzarray = razonsocial.split(" ");
    //     let apellido1 = "";
    //     let apellido2 = "";
    //     let nombre1 = "";
    //     let nombre2 = "";

    //     if (rzarray.length >= 1) {
    //         apellido1 = rzarray[0];
    //     }
    //     if (rzarray.length >= 2) {
    //         apellido2 = rzarray[1];
    //     }
    //     if (rzarray.length >= 3) {
    //         nombre1 = rzarray[2];
    //     }
    //     if (rzarray.length >= 4) {
    //         nombre2 = rzarray[3];
    //     }
    //     if (rzarray.length > 4) {
    //         for (let i = 4; i < rzarray.length; i++) {
    //             const element = rzarray[i];
    //             nombre2 += element
    //         }
    //     }

    //     this.natural.registro.apellidopaterno = apellido1;
    //     this.natural.registro.apellidomaterno = apellido2;
    //     this.natural.registro.primernombre = nombre1;
    //     this.natural.registro.segundonombre = nombre2;
    // }
}
