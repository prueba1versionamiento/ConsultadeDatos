import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-conError',
    templateUrl: '_registroConError.html',
    standalone: true,
    imports: [SharedModule]
})
export class RegistroConErrorComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @Input()
    cmoduloarchivo;

    @Input()
    ctipoarchivo;

    public listaRegistrosErrores: [];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TgenCargaArchErrores', 'BITACORAERRORES', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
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
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.cantidad = 80;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
        this.mfiltrosigual.pk_fproceso = this.fechaToInteger(this.fechaactual);
        this.mfiltrosigual.pk_cmodulo = this.cmoduloarchivo;
        this.mfiltrosigual.pk_ctipoarchivo = this.ctipoarchivo;
    }

    validaFiltrosConsulta(): boolean {
        if (this.estaVacio(this.mfiltrosigual.pk_ctipoarchivo)) {
            this.mostrarMensajeError('TIPO DE ARCHIVO REQUERIDO');
            return;
        }
        return super.validaFiltrosConsulta();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);

    }

    grabar(): void {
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
        this.listaRegistrosErrores = [];
        if (resp.cod == "OK") {
            this.listaRegistrosErrores = resp.listaRegistrosErrores;
            if (resp.archivoCorrecto != undefined) {
                this.mostrarMensajeError(resp.archivoErrores);
            }
        }
    }
}
