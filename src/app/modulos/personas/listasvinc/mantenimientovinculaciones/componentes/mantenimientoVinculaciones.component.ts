import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ConfirmationService } from 'primeng/api';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { LovVinculacionesComponent } from '@cima/modulos/personas/lov/vinculaciones/componentes/lov.vinculaciones.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-auth-listas',
    templateUrl: 'mantenimientoVinculaciones.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent, LovVinculacionesComponent]
})
export class MantenimientoVinculacionesComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: true })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(LovVinculacionesComponent, { static: true })
    private lovVinculaciones: LovVinculacionesComponent;

    public listasvinculados: any = [];

    public mostrarDialogoVinculaciones = false;

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'TperAutorizaVinculaciones', 'AUTORIZACIONLVINCULACIONES', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
        this.mcampos.camposfecha.fvencimiento = null;
    }

    crearNuevo() {
        super.crearNuevo();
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

    public ejecutarCons(event) {
        this.consultar();
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.fingreso', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TperTipoCausalVinculacion', 'nombre', 'ntipocausal', 'i.pk=t.ctipocausal');
        consulta.addSubquery('TperCausalVinculacion', 'nombre', 'ncausalvinculacion', 'i.pk.ctipocausal=t.ctipocausal and i.pk.ccausalvinculacion=t.ccausalvinculacion');
        consulta.addSubquery('TperTipoVinculacion', 'nombre', 'nvinculacionfamiliar', 'i.pk=t.ctipovinculacionfamiliar');
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersonafamiliar', 'i.pk.ccompania=t.pk.ccompania and i.pk.cpersona=t.cpersonafamiliar');
        consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'nestado', 'i.pk.ccatalogo=t.cestadoccatalogo and i.pk.cdetalle=t.cestadocdetalle');
        consulta.addSubquery('TcarSolicitud', 'pk', 'csolicitud', 'i.cautorizacionvinc=t.pk');
        consulta.addSubquery('TcarOperacion', 'pk', 'coperacion', 'i.cautorizacionvinc=t.pk');


        consulta.cantidad = 20;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        if (this.lregistros.length > 0) {
            const lRegistroAux = this.lregistros.filter((item) => {
                return (item.mdatos.csolicitud !== null) || (item.mdatos.coperacion !== null);
            });

            this.lregistros = null;
            this.lregistros = lRegistroAux;
        }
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

        if (resp.cod == 'OK') {
            this.enproceso = false;
            this.consultar();
        }
    }

    mostrarLovPersonas(): void {
        this.lovPersonas.showDialog();
    }

    fijarLovPersonasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltrosigual.pk_cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;

            this.consultar();
        }
    }

    mostrarLovVinculaciones(reg: any): void {
        this.lovVinculaciones.mcampos.cpersona = reg.cpersona;
        this.lovVinculaciones.mcampos.cautorizacionvinc = reg.pk;
        this.lovVinculaciones.consultar();
        this.lovVinculaciones.showDialog();
    }

    fijarViculacionesSelec(reg: any): void {

        if (reg !== undefined) {

            const lregistrosAux = this.lregistros.map((item) => {
                if (item.pk === reg.registro.cautorizacionvinc) {
                    item.ccausalvinculacion = reg.registro.ccausalvinculacion;
                    item.cpersonafamiliar = reg.registro.cpersonafamiliar;
                    item.ctipovinculacionfamiliar = reg.registro.ctipovinculacionfamiliar;
                    item.mdatos.npersonafamiliar = reg.registro.nombresvinc;
                    item.mdatos.nvinculacionfamiliar = reg.registro.ntipovinculacionfamiliar;
                }
                return item;
            });

            this.lregistros = null;
            this.lregistros = lregistrosAux;
        }
    }
}
