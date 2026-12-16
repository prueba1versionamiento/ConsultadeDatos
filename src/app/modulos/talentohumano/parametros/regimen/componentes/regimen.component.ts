import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-regimen',
    templateUrl: 'regimen.html',
    standalone: true,
    imports: [SharedModule]
})
export class RegimenComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    public lparametrosanuales: SelectItem[] = [{ label: '...', value: null }];

    public ltiporegimen: SelectItem[] = [{ label: '...', value: null }];

    public lmonsaldo: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TthuRegimen', 'REGIMEN', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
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
        this.registro.pk.ctiporegimen = registro.pk.ctiporegimen;
        this.registro.pk.csaldo = registro.pk.csaldo;
        this.registro.pk.anio = registro.pk.anio;
        super.selectRegistro(registro);
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.ctiporegimen', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TthuTipoRegimen', 'nombre', 'nregimen', 't.pk.ctiporegimen=i.pk');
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


    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaSaldoMonto = super.crearConsulta('TmonSaldo', 'Y', 't.pk', { cmodulo: 14 }, {});
        consultaSaldoMonto.cantidad = 10;
        this.addConsultaCatalogos('MONTOSALDO', consultaSaldoMonto, this.lmonsaldo, super.llenaListaCatalogo, 'pk');

        const consultaTipoRegimen = super.crearConsulta('TthuTipoRegimen', 'Y', 't.nombre', {}, {});
        consultaTipoRegimen.cantidad = 100;
        this.addConsultaCatalogos('TIPOREGIMEN', consultaTipoRegimen, this.ltiporegimen, super.llenaListaCatalogo, 'pk');

        const consultaParametrosA = super.crearConsulta('TthuParametrosAnuales', 'Y', 't.pk', {}, {});
        consultaParametrosA.cantidad = 100;
        this.addConsultaCatalogos('PARAMETROSANUALES', consultaParametrosA, this.lparametrosanuales, super.llenaListaCatalogo, 'pk');

        this.ejecutarConsultaCatalogos();
    }

    public postQueryCatalogos(resp) {
        this.lparametrosanuales = [{ label: '...', value: null }];
        let lrespuesta = resp.PARAMETROSANUALES;
        if (!this.estaVacio(lrespuesta)) {


            for (const item of lrespuesta) {
                this.lparametrosanuales.push({ label: item.pk, value: item.pk });
            }
        }
    }

}
