import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovModulosComponent } from '@cima/modulos/generales/lov/modulos/componentes/lov.modulos.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { EditorModule } from 'primeng/editor';

@Component({
    selector: 'app-tiporequisito',
    templateUrl: 'tipoRequisito.html',
    standalone: true,
    imports: [SharedModule, EditorModule, LovModulosComponent],
})
export class TipoRequisitoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovModulosComponent, { static: false })
    private lovmodulo: LovModulosComponent;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TdocTipoRequisito', 'TDOCTIPOREQUISITO', false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        if (this.estaVacio(this.mfiltrosigual.cmodulo)) {
            this.mostrarMensajeError('MÓDULO REQUERIDO');
            return;
        }
        super.crearNuevo();
        // this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.registro.cmodulo = this.mfiltrosigual.cmodulo;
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

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.cantidad = 20;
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
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }

    /**Muestra lov de grupos de base de conocimiento */
    mostrarLovModulo(): void {
        this.lovmodulo.showDialog();
    }

    /**Retorno de lov de grupos de base de conocimiento. */
    fijarLovModulo(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltrosigual.cmodulo = reg.registro.pk;
            this.mcampos.nmodulo = reg.registro.nombre;
            // this.registro.mdatos.cmodulo = reg.registro.pk;
            this.registro.mdatos.cmodulo = this.mfiltrosigual.cmodulo;
            this.mcampos.cmodulo = this.mfiltrosigual.cmodulo;
            this.consultar();
        }
    }

}
