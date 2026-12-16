import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-parametrodevengo',
    templateUrl: 'parametroDevengo.html',
    standalone: true,
    imports: [SharedModule]
})
export class ParametroDevengoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    public lregion: SelectItem[] = [{ label: '...', value: null }];

    public lmonsaldo: SelectItem[] = [{ label: '...', value: null }];

    public lmeses: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TthuParametrosDevengo', 'PARAMETROSDEVENGO', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
        this.lregion.push({ value: 1, label: 'COSTA' });
        this.lregion.push({ value: 2, label: 'SIERRA' });
        this.lregion.push({ value: 3, label: 'ORIENTE' });
        this.lregion.push({ value: 4, label: 'GALAPAGOS' });
        this.lregion.push({ value: 0, label: 'EXTERIOR' });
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
        this.registro.pk.csaldo = registro.pk.csaldo;
        this.registro.pk.cregion = parseInt(registro.pk.cregion);
        this.registro.mesdesde = this.mesupdate(registro.mesdesde);
        this.registro.meshasta = this.mesupdate(registro.meshasta);
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.csaldo', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TmonSaldo', 'nombre', 'nsaldo', 't.pk.csaldo=i.pk');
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

        const mfiltrosMeses: any = { pk_ccatalogo: 4 };
        const consMeses = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.pk.cdetalle', null, null, mfiltrosMeses);
        consMeses.cantidad = 20;
        this.addConsultaCatalogos('MESES', consMeses, this.lmeses, super.llenaListaCatalogo, 'pk.cdetalle');

        this.ejecutarConsultaCatalogos();
    }

    nregion(pk_region: string) {
        if (this.estaVacio(pk_region)) {
            return null;
        }
        const [region] = this.lregion.filter(o => { return o.value === parseInt(pk_region) })
        return (region != undefined) ? region.label : '';
    }

    nmes(pk_mes: number) {
        if (this.estaVacio(pk_mes)) {
            return null;
        }
        pk_mes = parseInt(pk_mes.toString());
        const [mes] = this.lmeses.filter(o => { return parseInt(o.value) === pk_mes })
        return (mes != undefined) ? mes.label : '';
    }

    mesupdate(pk_mes: number) {
        if (this.estaVacio(pk_mes)) {
            return null;
        }
        pk_mes = parseInt(pk_mes.toString());
        const [mes] = this.lmeses.filter(o => { return parseInt(o.value) === pk_mes })
        return (mes != undefined) ? mes.value : null;
    }

}
