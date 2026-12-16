import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovModulosComponent } from '../../lov/modulos/componentes/lov.modulos.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-catalogo-padre',
    templateUrl: '_catalogoPadre.html',
    standalone: true,
    imports: [SharedModule]
})
export class CatalogoPadreComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild(LovModulosComponent, { static: false })
    private lovmod: LovModulosComponent;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TgenCatalogo', 'CATALOGO', true, false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init();
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.optlock = 0;
        this.registro.cmodulo = this.mod;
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
        const consulta = super.crearConsulta(this.entityBean, 'N', 't.nombre', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TgenModulo', 'nombre', 'nmodulo', 'i.pk=t.cmodulo');
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        this.registro.esnuevo = true;
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.actualizar();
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

    mostrarLovModulo(): void {
        this.lovmod.consultar();
        this.lovmod.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovModuloSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.cmodulo = reg.registro.pk;
            this.registro.mdatos.nmodulo = reg.registro.nombre;
        }
    }
}
