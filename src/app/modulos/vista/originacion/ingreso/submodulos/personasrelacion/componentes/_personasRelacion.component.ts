import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovPersonasComponent } from '../../../../../../personas/lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-personas-relacion',
    templateUrl: '_personasRelacion.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent]
})
export class PersonasRelacionComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    public lrelacion: SelectItem[] = [{ label: '...', value: null }];
    public esmayoredad = false;
    public tipopersona = 'N';

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TvisSolicitudPersona', 'TVISSOLICITUDPERSONA', false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.llamarnuevo = false;
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeError('PERSONA REQUERIDA');
            return;
        }
        super.crearNuevo();
        this.registro.pk.csolicitud = this.mfiltros.pk_csolicitud;
        this.registro.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    }

    crearNuevoCotitular() {
        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeError('PERSONA REQUERIDA');
            return;
        }
        super.crearNuevo();
        this.registro.pk.csolicitud = this.mfiltros.pk_csolicitud;
        this.registro.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.registro.crelacionpersona = 'COT';
    }

    crearNuevoTutor() {
        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeError('PERSONA REQUERIDA');
            return;
        }
        super.crearNuevo();
        this.registro.pk.csolicitud = this.mfiltros.pk_csolicitud;
        this.registro.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.registro.crelacionpersona = 'TUT';
    }

    crearNuevoBeneficiario() {
        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeError('PERSONA REQUERIDA');
            return;
        }
        super.crearNuevo();
        this.registro.pk.csolicitud = this.mfiltros.pk_csolicitud;
        this.registro.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.registro.crelacionpersona = 'BEN';
    }

    actualizar() {
        super.actualizar();
        this.fijarPerRel(this.registro.crelacionpesona);
    }

    fijarPerRel(crelacionpesona: any) {
        for (const i in this.lrelacion) {
            if (this.lrelacion.hasOwnProperty(i)) {
                const reg: any = this.lrelacion[i];
                if (reg !== undefined && reg.value !== null && reg.value === Number(crelacionpesona)) {
                    this.registro.mdatos.nrelacion = reg.label;
                }
            }
        }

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

    }

    public consultarAnterior() {
        if (!this.validaFiltrosRequeridos()) {
            return;
        }
        super.consultarAnterior();
    }

    public consultarSiguiente() {
        if (!this.validaFiltrosRequeridos()) {
            return;
        }
        super.consultarSiguiente();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cpersona', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TvisRelacionPersona', 'nombre', 'nrelacion', 'i.pk = t.crelacion');
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona = t.pk.cpersona');
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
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

    public postCommit(resp: any, dtoext = null) {
        super.postCommitEntityBean(resp, dtoext);
    }

    /**Muestra lov de personas */
    mostrarLovPersona(): void {
        this.lovPersonas.mfiltrosigual.tipodepersona = 'N';
        this.lovPersonas.showDialog();
    }


    /**Retorno de lov de personas. */
    fijarLovPersonaSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.pk.cpersona = reg.registro.cpersona;
            this.registro.mdatos.npersona = reg.registro.nombre;
        }
    }

    obtenerCotitulares() {
        const lpersonas = [];
        for (const item of this.lregistros) {
            if (item.crelacionpersona === 'COT') {
                lpersonas.push(item);
            }
        }
        return lpersonas;
    }

    obtenerTutores() {
        const lpersonas = [];
        for (const item of this.lregistros) {
            if (item.crelacionpersona === 'TUT') {
                lpersonas.push(item);
            }
        }
        return lpersonas;
    }

    obtenerBeneficiarios() {
        const lpersonas = [];
        for (const item of this.lregistros) {
            if (item.crelacionpersona === 'BEN') {
                lpersonas.push(item);
            }
        }
        return lpersonas;
    }

    tieneTutor(): boolean {
        let tienetutor = false;
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                const reg: any = this.lregistros[i];
                if (reg.crelacionpersona === 'TUT') {
                    tienetutor = true;
                }
            }
        }
        return tienetutor;
    }



    crearNuevoCotitularFirma(reg: any) {
        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeError('PERSONA REQUERIDA');
            return;
        }
        super.crearnuevoRegistro();
        this.registro.pk.cpersona = reg.cpersona;
        this.registro.mdatos.npersona = reg.mdatos.npersona;
        this.registro.pk.csolicitud = this.mfiltros.pk_csolicitud;
        this.registro.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.registro.crelacionpersona = 'COT';
        this.registro.mdatos.regpadre = reg.idreg;
        this.actualizar();
    }


    eliminarCotitularFirma(reg: any) {
        this.selectRegistro(reg);
        this.eliminar();
    }
}
