import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ConfirmationService } from 'primeng/api';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { SelectItem } from 'primeng/api';
import { Message } from '@cima/libreria/Message';
import { v4 as uuidv4 } from 'uuid';
import { SharedModule } from '@cima/util/shared/shared.module';
import { LovPersonasPepsComponent } from '@cima/modulos/personas/lov/personaspeps/componentes/lov.personaspeps.component';

@Component({
    selector: 'app-registro-pepsIndirectos',
    templateUrl: 'pepsIndirectos.html',
    standalone: true,
    imports: [SharedModule, LovPersonasPepsComponent]
})
export class PepsIndirectosComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formularioSentenciados', { static: true }) formularioSentenciados: NgForm;

    @ViewChild(LovPersonasComponent, { static: true })
    private lovPersonas: LovPersonasComponent;

    @ViewChild('lovpersonavinculada', { static: false })
    private lovPersonasVinculada: LovPersonasComponent;

    public ltipovinculacion: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'TperPepsIndirectos', 'PEPSINDIRECTOS', true);
        this.componentehijo = this;
    }
    msgs: Message[];

    ngOnInit() {
        super.init(this.formularioSentenciados);
        this.consultarCatalogos();
        this.registro.pk = null
    }

    ngAfterViewInit() {

    }

    crearNuevo() {
        super.crearNuevo();

        this.registro.mdatos.csucursaling = this.appService.dtoServicios.mradicacion.csucursal;
        this.registro.mdatos.cagenciaing = this.appService.dtoServicios.mradicacion.cagencia;
        this.registro.mdatos.nsucursal = this.appService.dtoServicios.mradicacion.nsucursal;
        this.registro.mdatos.nagencia = this.appService.dtoServicios.mradicacion.nagencia;
        this.registro.cusuarioing = this.appService.dtoServicios.mradicacion.cusuario;
        this.registro.cmodulo = this.mod;
        this.registro.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
        this.registro.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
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
        super.consultar();
    }





    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }
    validaGrabar() {
        return super.validaGrabar('NO HA REALIZADADO LA VALIDACIÓN DEL FORMULARIO[DATOS GENERAL]');
    }
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }



    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento

        //this.crearDtoMantenimiento();
        if (!this.registro.pk) {
            super.mostrarMensajeError("INGRESE IDENTIFICACION");
            return;
        }
        if (!this.registro.apellidosnombres) {
            super.mostrarMensajeError("INGRESE NOMBRES COMPLETOS");
            return;
        }
        if (!this.registro.actividad) {
            super.mostrarMensajeError("INGRESE CARGO O ACTIVIDAD ECONOMICA");
            return;
        }
        if (!this.registro.identificacionpeps) {
            super.mostrarMensajeError("INGRESE PERSONA VINCULADA");
            return;
        }
        if (!this.registro.ctipovinculacion) {
            super.mostrarMensajeError("INGRESE TIPO VINCULACION");
            return;
        }
        this.crearDtoMantenimiento()
        super.grabar();
    }

    public crearDtoMantenimiento() {

        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {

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

    fijarLovPersonaVinculadaSelec(reg: any): void {
        if (reg.registro !== undefined) {
            if (reg.registro.tp != undefined && reg.registro.tp == "J") {
                this.msgs = [{ id: uuidv4(), severity: 'error', summary: 'PERSONA JURÍDICA NO SE PUEDE VINCULAR' }];
                return;
            }
            this.registro.identificacionpeps = reg.registro.numerodocumento;
            this.registro.mdatos.nombrepeps = reg.registro.apellidosnombres;
            this.registro.estadopeps = reg.registro.estado

        }
    }

    mostrarLovPersonaVinculada(): void {
        this.lovPersonasVinculada.showDialog();
    }

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const consTipoVinc = super.crearConsulta('TperTipoVinculacion', 'Y', 't.nombre', {}, {}, { esvinculacionfamiliar: true });
        consTipoVinc.cantidad = 100;
        this.addConsultaCatalogos('TIPOVINFAMILIAR', consTipoVinc, this.ltipovinculacion, super.llenaListaCatalogo, 'pk');
        this.ejecutarConsultaCatalogos();

    }
    cambiarTipoVinculacion(event: any): any {
        for (const i in this.ltipovinculacion) {
            if (this.ltipovinculacion.hasOwnProperty(i)) {
                if (this.ltipovinculacion[i].value === this.registro.vinculacion) {
                    this.registro.ctipovinculacion = this.ltipovinculacion[i].label;
                }
            }
        }
    }
}
