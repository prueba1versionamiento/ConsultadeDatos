import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-ventanillas-extension',
    templateUrl: 'ventanillasextension.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent],
})
export class VentanillasExtensionComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: true })
    private lovPersonas: LovPersonasComponent;

    @ViewChild('gestoroperativo', { static: true })
    private lovPersonaGestor: LovPersonasComponent;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];
    public lagenciastotal: SelectItem[] = [{ label: '...', value: null }];
    public lagenciasFilto: SelectItem[] = [{ label: '...', value: null }];
    public lagencias: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TgenVentanillaExtension', 'VENTANILLAEXTENSION', false, true);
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
        this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.registro.optlock = 0;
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
        this.cambiarSucursal({ value: this.registro.pk.csucursal });
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cventanillaextension', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.csucursal = t.pk.csucursal and i.pk.ccompania = t.pk.ccompania');
        consulta.addSubquery('TgenAgencia', 'nombre', 'nagencia', 'i.pk.cagencia = t.pk.cagencia and i.pk.csucursal = t.pk.csucursal and i.pk.ccompania = t.pk.ccompania');
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'nresponsable', 'i.pk.cpersona = t.cpersonajefe and i.pk.ccompania = t.pk.ccompania');
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersonagestor', 'i.pk.cpersona = t.cpersonagestor and i.pk.ccompania = t.pk.ccompania');
        consulta.cantidad = 80;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
        this.mfiltrosigual.pk_csucursal = this.mcampos.csucursal;
        this.mfiltrosigual.pk_cagencia = this.mcampos.cagencia;
        this.mfiltrosigual.pk_cventanillaextension = this.mcampos.cventanillaextension;
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    /** Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);

    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }


    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 30;
        this.addConsultaCatalogos('SUCURSALES', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

        const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
        consultaAgencia.cantidad = 1000;
        this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, super.llenaListaCatalogo);

        this.ejecutarConsultaCatalogos();
    }

    cambiarSucursalFiltro(event: any) {
        if (this.estaVacio(event?.value)) {
            this.mcampos.cagencia = null;
            return;
        }

        this.fijarListaAgenciasFiltro(Number(event.value));
    }

    fijarListaAgenciasFiltro(csucursal: any) {
        this.lagenciasFilto = [];
        this.lagenciasFilto.push({ label: '...', value: null });
        for (const i in this.lagenciastotal) {
            if (this.lagenciastotal.hasOwnProperty(i)) {
                const reg: any = this.lagenciastotal[i];
                if (reg !== undefined && reg.value !== '' && reg.value !== null && reg.value.csucursal === Number(csucursal)) {
                    this.lagenciasFilto.push({ label: reg.label, value: reg.value.cagencia });
                }
            }
        }
    }

    cambiarSucursal(event: any) {
        if (this.estaVacio(event?.value)) {
            return;
        }

        this.registro.mdatos.nsucursal = this.lsucursales.find((reg: any) => reg.value === event.value)?.label;

        this.fijarListaAgencias(event.value);
    }

    fijarListaAgencias(csucursal: number) {
        this.lagencias = [
            { label: '...', value: null }, // Elemento inicial
            ...this.lagenciastotal
                .filter((reg: any) => reg?.value?.csucursal === csucursal) // Filtrar por sucursal
                .map((reg: any) => ({ label: reg.label, value: reg.value.cagencia })) // Transformar al formato deseado
        ];
    }


    mostrarLovPersonas(): void {

        if (this.estaVacio(this.registro.pk.cagencia) || this.estaVacio(this.registro.pk.csucursal)) {
            return this.mostrarMensajeError('DEBE SELECCIONAR UNA SUCURSAL CON SU RESPECTIVA AGENCIA');
        }

        this.limpiarMensajes();

        this.lovPersonas.mfiltrosigual.tipodepersona = 'N';
        this.lovPersonas.mfiltrosesp.cpersona = ' in ( select i.pk.cpersona from TthuEmpleado i, TthuEmpleadoCargo j where i.pk.cpersona = j.pk.cpersona and j.pk.ccompania = i.pk.ccompania and j.ccargo = 6 and i.cagencia = ' + this.registro.pk.cagencia + ' and i.csucursal = ' + this.registro.pk.csucursal + ' and j.activo = true )';

        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.cpersonajefe = reg.registro.cpersona;
            this.registro.mdatos.nresponsable = reg.registro.nombre;

        }
    }

    cambiarNombreAgencia(event: any) {
        this.registro.mdatos.nagencia = this.lagencias.find((reg: any) => reg.value === event.value)?.label;
    }



    mostrarLovPersonasGestor(): void {

        if (this.estaVacio(this.registro.pk.cagencia) || this.estaVacio(this.registro.pk.csucursal)) {
            return this.mostrarMensajeError('DEBE SELECCIONAR UNA SUCURSAL CON SU RESPECTIVA AGENCIA');
        }

        this.limpiarMensajes();

        this.lovPersonaGestor.mfiltrosigual.tipodepersona = 'N';
        this.lovPersonaGestor.mfiltrosesp.cpersona = ' in ( select i.pk.cpersona from TthuEmpleado i, TthuEmpleadoCargo j where i.pk.cpersona = j.pk.cpersona and j.pk.ccompania = i.pk.ccompania and j.ccargo = 15 and i.cagencia = ' + this.registro.pk.cagencia + ' and i.csucursal = ' + this.registro.pk.csucursal + ' and j.activo = true )';

        this.lovPersonaGestor.showDialog();
    }


    fijarLovPersonasSelecGestor(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.cpersonagestor = reg.registro.cpersona;
            this.registro.mdatos.npersonagestor = reg.registro.nombre;

        }
    }


}
