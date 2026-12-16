import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-especie-control',
    templateUrl: '_especieControl.html',
    standalone: true,
    imports: [SharedModule]
})
export class EspecieControlComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    public ltipoespecie: SelectItem[] = [{ label: '...', value: null }];

    public rangousuarioseleccionado: any = null;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TgenEspecieControl', 'TGENESPECIECONTROL', false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
        this.mfiltrosigual.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.mfiltrosigual.cusuario = this.appService.dtoServicios.mradicacion.cusuario;
        this.mfiltrosigual.pk_csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        this.mfiltrosigual.pk_cagencia = this.appService.dtoServicios.mradicacion.cagencia;
        this.mfiltrosigual.pk_cagencia = this.appService.dtoServicios.mradicacion.cagencia;
    }

    crearNuevo() {
        //
    }

    actualizar() {
        //  super.actualizar();
    }

    eliminar() {
        // super.eliminar();
    }

    cancelar() {
        // super.cancelar();
    }

    public selectRegistro(registro: any) {
        // super.selectRegistro(registro);
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta() {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.numespecie', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'nestado', 'i.pk.ccatalogo = 9484 and i.pk.cdetalle = t.cdetalleestadoautorizacion');
        consulta.cantidad = 15;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {

    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    grabar(): void {
        //
    }

    public postCommit(resp: any) {
        // super.postCommitEntityBean(resp);
    }
}
