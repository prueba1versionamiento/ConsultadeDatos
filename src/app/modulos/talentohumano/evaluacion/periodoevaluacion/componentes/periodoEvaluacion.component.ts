import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-periodoevaluacion',
    templateUrl: 'periodoEvaluacion.html',
    standalone: true,
    imports: [SharedModule]
})
export class PeriodoEvaluacionComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    public lfrecuencias: SelectItem[] = [{ label: '...', value: null }];

    public ltiposevaluacion: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TthuPeriodoEvaluacion', 'PERIODOEVALUACION', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
        this.mcampos.camposfecha.finicio = null;
        this.mcampos.camposfecha.ffin = null;
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.ctipoevaluacionccatalogo = 9387;
        this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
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
        consulta.addSubquery('TgenFrecuencia', 'nombre', 'nfrecuencia', 't.cfrecuecia=i.pk');
        consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'ncatalogo', 't.ctipoevaluacionccatalogo=i.pk.ccatalogo and t.ctipoevaluacioncdetalle=i.pk.cdetalle');
        consulta.cantidad = 80;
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

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaFrec = super.crearConsulta('TgenFrecuencia', 'Y', 't.nombre', {}, {});
        consultaFrec.cantidad = 20;
        this.addConsultaCatalogos('FRECUENCIAS', consultaFrec, this.lfrecuencias, super.llenaListaCatalogo, 'pk');

        const cTipEvaluacion = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.pk.cdetalle', null, null, { pk_ccatalogo: 9387, activo: true });
        cTipEvaluacion.cantidad = 20;
        this.addConsultaCatalogos('TIPOEVALUACION', cTipEvaluacion, this.ltiposevaluacion, super.llenaListaCatalogo, 'pk.cdetalle', null, true);

        this.ejecutarConsultaCatalogos();
    }

}
