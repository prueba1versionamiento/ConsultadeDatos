import { SelectItem } from 'primeng/api';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ChequesDevueltosComponent } from '../submodulos/chequesdevueltos/componentes/chequesDevueltos.component';
import { CargaArchivosComponent } from '../../chequesdepositados/submodulos/cargaarchivos/componentes/cargaArchivos.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
    selector: 'app-cheques-conf-dev',
    templateUrl: 'devolucionConfirmacionCheques.html',
    standalone: true,
    imports: [SharedModule, ChequesDevueltosComponent, CargaArchivosComponent],
})
export class DevolucionConfirmacionChequesComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    public lcoincidencias: SelectItem[] = [{ label: '...', value: null }];
    public lbancos: SelectItem[] = [{ label: '...', value: null }];
    public editacheck = false;
    public editaoendientes = false;
    public activaeditarpendientes = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TcajDevueltosFinancoop', 'CHEQUESDEVUELTOS', false, false);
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
        this.crearDtoConsulta();
        super.consultar();
        if (this.editaoendientes) {
            this.activaeditarpendientes = true;

        } else {
            this.activaeditarpendientes = false;
        }
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp);
        consulta.cantidad = 50;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {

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

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        if (resp.cod === 'OK') {
            this.enproceso = false;
            this.consultar();
        }

    }

}
