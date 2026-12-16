import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { PickListModule } from 'primeng/picklist';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';

@Component({
    selector: 'app-reasig-indiv-ejecutivo',
    templateUrl: 'reasigIndividualEjecutivo.html',
    standalone: true,
    imports: [SharedModule, PickListModule, LovUsuariosComponent]
})
export class ReasigIndividualEjecutivoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('asesororigen', { static: false })
    private lovUsuariosOrigen: LovUsuariosComponent;

    @ViewChild('asesordestino', { static: false })
    private lovUsuariosDestino: LovUsuariosComponent;

    public lasignaciones = [];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'LOPEASIGNACION', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
    }

    crearNuevo() {

    }

    actualizar() {
        //
    }

    eliminar() {
        //
    }

    cancelar() {
        //
    }

    public selectRegistro(registro: any) {
        //
    }

    consultar() {
        this.cambiaAsignar();
        this.crearDtoConsulta();

        if (this.mod === 6) {
            this.rqConsulta.CODIGOCONSULTA = 'PLACONSOPEASIGNACION_EJECUT';
        } else {
            this.rqConsulta.CODIGOCONSULTA = 'VISCONSOPEASIGNACION_EJECUT';
        }
        this.rqConsulta.cusuarioorigen = this.mfiltros.cusuarioorigen;
        this.rqConsulta.coperacion = this.mfiltros.coperacion;
        this.rqConsulta.sinasignar = this.mfiltros.sinasignar;
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        const consulta = super.crearConsulta(this.entityBean, 'Y', '', this.mfiltros, this.mfiltrosesp);
        consulta.cantidad = 20;
        this.addConsulta(consulta);
        return consulta;
    }

    validaFiltrosConsulta(): boolean {
        if (this.mfiltros.sinasignar == undefined) {
            this.mfiltros.sinasignar = false;
        }
        if (!this.validaFiltrosRequeridos()) {
            this.mostrarMensajeError('FILTROS DE CONSULTA REQUERIDOS');
            return false;
        }
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    grabar(): void {
        if (this.estaVacio(this.mfiltros.cusuariodestino)) {
            this.mostrarMensajeError('EJECUTIVO DESTINO REQUERIDO');
            return;
        }
        this.rqMantenimiento.lasignaciones = this.lasignaciones;
        this.rqMantenimiento.cusuariodestino = this.mfiltros.cusuariodestino;
        super.grabar();
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        if (resp.cod === 'OK') {
            this.lasignaciones = [];

            this.enproceso = false;
            this.consultar();
        }
    }

    mostrarLovUsuariosOrigen(): void {
        this.lovUsuariosOrigen.showDialog();
    }

    fijarLovUsuariosOrigenSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltros.cusuarioorigen = reg.registro.mdatos.cusuario;
            this.mcampos.npersonaorigen = reg.registro.mdatos.npersona;
        }
    }

    mostrarLovUsuariosDestino(): void {
        this.lovUsuariosDestino.showDialog();
    }

    fijarLovUsuariosDestinoSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltros.cusuariodestino = reg.registro.mdatos.cusuario;
            this.mcampos.npersonadestino = reg.registro.mdatos.npersona;
        }
    }

    public cambiaAsignar() {
        if (this.mfiltros.sinasignar) {
            this.mfiltros.cusuarioorigen = null;
            this.mcampos.npersonaorigen = null;
            this.mfiltros.coperacion = null;
        }
    }

}
