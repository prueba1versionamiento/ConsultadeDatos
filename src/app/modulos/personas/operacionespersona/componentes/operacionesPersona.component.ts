import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { OperacionesPlazoComponent } from './_operacionesPlazo.component';
import { LovPersonasComponent } from '../../lov/personas/componentes/lov.personas.component';
import { OperacionesVistaComponent } from './_operacionesVista.component';
import { LovModulosComponent } from '@cima/modulos/generales/lov/modulos/componentes/lov.modulos.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-operaciones-persona',
    templateUrl: 'operacionesPersona.html',
    standalone: true,
    imports: [SharedModule, OperacionesPlazoComponent, OperacionesVistaComponent, LovPersonasComponent, LovModulosComponent],
})
export class OperacionesPersonaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(OperacionesPlazoComponent, { static: false })
    operacionesPlazo: OperacionesPlazoComponent;

    @ViewChild(OperacionesVistaComponent, { static: false })
    operacionesVista: OperacionesVistaComponent;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(LovModulosComponent, { static: false })
    private lovModulo: LovModulosComponent;

    public lmodulos: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'OPERACIONESPERSONA', true, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.formvalidado = true;
    }

    ngAfterViewInit() {

    }

    crearNuevo() {

    }

    actualizar() {
        super.actualizar();
    }

    eliminar() {

    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    // Inicia CONSULTA *********************
    consultar() {
        if (this.estaVacio(this.mcampos.cpersona) || this.estaVacio(this.mcampos.npersona)) {
            this.mostrarMensajeError("SELECCIONE UNA PERSONA");
            return
        }
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta() {
        this.fijarFiltrosConsulta();

        const consOperacionPlazo = this.operacionesPlazo.crearDtoConsulta();
        this.addConsultaPorAlias(this.operacionesPlazo.alias, consOperacionPlazo);

        const consOperacionVista = this.operacionesVista.crearDtoConsulta();
        this.addConsultaPorAlias(this.operacionesVista.alias, consOperacionVista);
    }

    public fijarFiltrosConsulta() {
        this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;

        this.operacionesPlazo.mfiltros.cpersona = this.mcampos.cpersona;
        this.operacionesPlazo.mfiltros.cestatus = 'VIG';
        this.operacionesPlazo.fijarFiltrosConsulta();

        let mfiltrosEsp = {
            'cestatus': ' in(\'ACT\')'
        }

        this.operacionesVista.mfiltros.cpersona = this.mcampos.cpersona;
        this.operacionesVista.mfiltrosesp = mfiltrosEsp;
        this.operacionesVista.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    public postQuery(resp: any) {
        // super.postQueryEntityBean(resp);
        this.registro.cmodulo == 5 ? this.operacionesVista.postQuery(resp) : this.operacionesPlazo.postQuery(resp);
    }

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = [];
        super.addMantenimientoPorAlias(this.operacionesPlazo.alias, this.operacionesPlazo.getMantenimiento(1));
        super.addMantenimientoPorAlias(this.operacionesVista.alias, this.operacionesVista.getMantenimiento(2));
        super.grabar();
    }

    validaGrabar(msg?: string): boolean {
        if (this.estaVacio(this.mcampos.cpersona) || this.estaVacio(this.mcampos.npersona)) {
            this.mostrarMensajeError("SELECCIONE UNA PERSONA");
            return false;
        }
        if (this.estaVacio(this.registro.cmodulo)) {
            this.mostrarMensajeError("SELECCIONE UN MODULO");
            return false;
        }
        return true;
    }

    public postCommit(resp: any) {
        this.operacionesPlazo.postCommit(resp, this.getDtoMantenimiento(this.operacionesPlazo.alias));
        this.operacionesVista.postCommit(resp, this.getDtoMantenimiento(this.operacionesVista.alias));
    }

    /**Muestra lov de personas */
    mostrarLovPersonas(): void {
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
        }
        if (!this.estaVacio(this.registro.cmodulo)) {
            this.consultar();
        }
    }

    /**Muestra lov de modulos */
    mostrarLovModulo(): void {
        this.lovModulo.showDialog();
        if (!this.lovModulo.consulto) {
            let mFiltrosEspecial = {
                'siglas': ' in(\'VIS\',\'PLA\')'
            }
            this.lovModulo.mfiltrosesp = mFiltrosEspecial;
            this.lovModulo.consultar();
        }
    }

    /**Retorno de lov de modulos*/
    fijarLovModuloSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.cmodulo = reg.registro.pk;
            this.registro.mdatos.nmodulo = reg.registro.nombre;
        }
        this.consultar();
        if (this.registro.cmodulo == 5) {
            this.operacionesVista.verVista = true;
            this.operacionesPlazo.verPlazo = false;
        } else {
            this.operacionesPlazo.verPlazo = true;
            this.operacionesVista.verVista = false;
        }
    }
}
