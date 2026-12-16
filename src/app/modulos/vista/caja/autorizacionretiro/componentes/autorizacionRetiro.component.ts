import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ConfirmationService } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-auth-ret',
    templateUrl: 'autorizacionRetiro.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent]
})
export class AutorizacionRetiroComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('pconsulta', { static: false })
    private lovPersonas: LovPersonasComponent;

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'TvisAutorizacionRetiro', 'AUTHRETIRO', false);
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

    // Inicia CONSULTA *********************
    consultar() {
        if (this.estaVacio(this.mfiltros.cpersona)) {
            return;
        }
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.fingreso', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.ccompania=t.ccompania and i.pk.csucursal=t.csucursal');
        consulta.addSubquery('TgenTransaccion', 'nombre', 'ntran', 'i.pk.cmodulo=t.cmodulo and i.pk.ctransaccion=t.ctransaccion');
        consulta.addSubquery('TgenTransaccion', 'nombre', 'ntran', 'i.pk.cmodulo=t.cmodulo and i.pk.ctransaccion=t.ctransaccion');
        consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'motivo', 'i.pk.cdetalle=t.cdetalleproceso');
        consulta.addSubquery('TvisOperacion', 'nombre', 'ncliente', 'i.pk=t.pk.coperacion');

        consulta.cantidad = 20;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
        this.mfiltrosigual.pk_fcontable = this.appService.dtoServicios.mradicacion.fcontable;
        this.mfiltrosigual.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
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

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }

    /**Muestra lov de personas */
    mostrarLovPersonas(): void {
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonaSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltros.cpersona = reg.registro.cpersona;
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
            this.mcampos.identificacion = reg.registro.identificacion;
        }
    }

    public autorizarRetiro(reg) {
        this.confirmationService.confirm({
            message: '¿Está seguro que desea aprobar?',
            header: 'Confirmación',
            acceptLabel: 'Sí',
            rejectLabel: 'No',
            acceptIcon: 'pi pi-check',
            rejectIcon: 'pi pi-times',
            accept: () => {
                this.selectRegistro(reg);
                this.registro.cusuarioautoriza = this.appService.dtoServicios.mradicacion.cusuario;
                this.registro.fautoriza = this.fechaactual;
                this.actualizar();
                this.grabar();
            }
        });
    }

    public negarRetiro(reg) {
        this.confirmationService.confirm({
            message: '¿Está seguro que desea negar?',
            header: 'Confirmación',
            acceptLabel: 'Sí',
            rejectLabel: 'No',
            acceptIcon: 'pi pi-check',
            rejectIcon: 'pi pi-times',
            accept: () => {
                this.selectRegistro(reg);
                this.registro.cusuarioniega = this.appService.dtoServicios.mradicacion.cusuario;
                this.registro.fniega = this.fechaactual;
                this.actualizar();
                this.grabar();
            }
        });
    }

    public manejaPendientes(event: any) {
        if (event.checked) {
            this.mfiltrosesp.cusuarioautoriza = 'is null';
            this.mfiltrosesp.cusuarioniega = 'is null';

            this.mcampos.autorizados = null;
            this.mcampos.negados = null;
            this.mcampos.todos = null;
            this.consultar();
            return;
        } else {
            this.mcampos.pendientes = null;
        }
    }

    public manejaAutorizados(event: any) {
        if (event.checked) {
            this.mfiltrosesp.cusuarioautoriza = 'is not null';
            this.mfiltrosesp.cusuarioniega = undefined;

            this.mcampos.pendientes = null;
            this.mcampos.negados = null;
            this.mcampos.todos = null;
            //this.editaoendientes = false;
            this.consultar();
            return;
        } else {
            this.mcampos.autorizados = null;
        }
    }

    public manejaNegados(event: any) {
        if (event.checked) {
            this.mfiltrosesp.cusuarioniega = 'is not null';
            this.mfiltrosesp.cusuarioautoriza = undefined;

            this.mcampos.pendientes = null;
            this.mcampos.autorizados = null;
            this.mcampos.todos = null;
            this.consultar();
            return;
        } else {
            this.mcampos.negados = null;
        }
    }

    public manejaTodos(event: any) {
        if (event.checked) {
            this.mcampos.pendientes = null;
            this.mcampos.negados = null;
            this.mcampos.autorizados = null;

            this.mfiltrosesp.cusuarioautoriza = undefined;
            this.mfiltrosesp.cusuarioniega = undefined;
            this.consultar();
            return;
        } else {
            this.mcampos.autorizados = null;

        }
    }
}
