import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ConfirmationService } from 'primeng/api';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-auto-asistencia-medica',
    templateUrl: 'autorizacionAsistenciaMedica.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent]
})
export class AutorizacionAsistenciaMedicaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: true })
    private lovPersonas: LovPersonasComponent;

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'TcarAutorizacionAsisMedica', 'AUTORIZACIONASISTENCIAMEDICA', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {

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
        consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.ccompania=t.ccompania and i.pk.csucursal=t.csucursal');
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.ccompania=t.ccompania and i.pk.cpersona=t.pk.cpersona');
        consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'nestado', 'i.pk.ccatalogo=t.ccatalogoproceso and i.pk.cdetalle=t.cdetalleproceso');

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


    public autorizar() {
        this.confirmationService.confirm({
            message: 'Está seguro que desea autorizar?',
            header: 'Confirmación',
            acceptLabel: 'Sí',
            rejectLabel: 'No',
            acceptIcon: 'pi pi-check',
            rejectIcon: 'pi pi-times',
            accept: () => {
                // this.selectRegistro(reg);
                this.registro.cusuarioautoriza = this.appService.dtoServicios.mradicacion.cusuario;
                this.registro.fautoriza = new Date().getTime();
                this.registro.cdetalleproceso = 'APR';
                this.actualizar();
                this.grabar();
            }
        });
    }

    public negar() {
        this.confirmationService.confirm({
            message: 'Está seguro que desea negar?',
            header: 'Confirmación',
            acceptLabel: 'Sí',
            rejectLabel: 'No',
            acceptIcon: 'pi pi-check',
            rejectIcon: 'pi pi-times',
            accept: () => {
                // this.selectRegistro(reg);
                this.registro.cusuarioniega = this.appService.dtoServicios.mradicacion.cusuario;
                this.registro.fniega = this.fechaactual;
                this.registro.cdetalleproceso = 'NEG';
                this.actualizar();
                this.grabar();
            }
        });
    }
}
