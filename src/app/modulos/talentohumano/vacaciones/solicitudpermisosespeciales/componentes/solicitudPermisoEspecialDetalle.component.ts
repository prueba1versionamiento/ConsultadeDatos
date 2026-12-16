import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-sol-permisoespecial-detalle',
    template: '',
    standalone: true,
    imports: [SharedModule]
})
export class SolicitudPermisoEspecialDetalleComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @Input()
    public solicitud: BaseComponent;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TthuSolPermisoDetalle', 'SOLPERMISODETALLE', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
        this.mcampos.camposfecha.fpermiso = null;
    }

    crearNuevo() {
        console.log("abrir");
        if (this.estaVacio(this.mcampos.idregpadre)) {
            console.log("return vacio");
            return;
        }
        super.crearNuevo();
        this.registro.pk.cpersona = this.mcampos.cpersona;
        this.registro.mdatos.pk.cpersona = this.mcampos.cpersona;
        if (!this.estaVacio(this.mcampos.csolicitudpadre)) {
            this.registro.pk.csolicitud = this.mcampos.csolicitudpadre;
        } else if (!this.estaVacio(this.mcampos.idregpadre)) {
            this.registro.mdatos.idregpadre = this.mcampos.idregpadre;
        }
    }

    actualizar() {
        this.registro.fpermiso = this.fechaToInteger(this.registro.mdatos.fpermiso);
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
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.fpermiso', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.cantidad = 10000;

        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
        this.mfiltrosesp.pk_csolicitud = 'in(select s.pk from TthuSolVacaciones s where s.cpersona = ' + this.mcampos.cpersona + ')';
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    grabar(): void {
        //
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any, dtoext = null) {
        super.postCommitEntityBean(resp, dtoext);
    }
}
