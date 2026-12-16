import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-tipopermiso',
    templateUrl: 'tipoPermiso.html',
    standalone: true,
    imports: [SharedModule]
})
export class TipoPermisoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    public ljornadas: SelectItem[] = [{ label: '...', value: null }];
    public lpermisodetalle: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TthuTipoPermiso', 'TIPOPERMISO', false, false);

        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarSubcatalagosTipoPermiso();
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

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.nombre', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.cantidad = 20;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    /** Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);

    }

    grabar(): void {

        console.log(this.rqMantenimiento);

        console.log(this.rqMantenimiento.ctipopermisopadre);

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

    consultarSubcatalagosTipoPermiso(permisoPadre: number = 0): any {
        this.encerarConsultaCatalogos();
        const mfiltrosMetodo: any = { 'ctipopermisopadre =': permisoPadre };
        const consultaTipoPermiso = super.crearConsulta('TthuTipoPermiso', 'Y', 't.nombre', {}, mfiltrosMetodo);
        consultaTipoPermiso.cantidad = 100;
        console.log(consultaTipoPermiso);
        this.addConsultaCatalogos('TIPODETALLEPERMISO', consultaTipoPermiso, this.lpermisodetalle, super.llenaListaCatalogo, 'pk');
        this.ejecutarConsultaCatalogos();
    }
}
