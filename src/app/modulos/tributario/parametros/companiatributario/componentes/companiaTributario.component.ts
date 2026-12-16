import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovTipoContribuyenteComponent } from '@cima/modulos/tributario/lov/tipocontribuyente/componentes/lov.tipoContribuyente.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { DividerModule } from 'primeng/divider';

@Component({
    selector: 'app-compania-tributario',
    templateUrl: 'companiaTributario.html',
    standalone: true,
    imports: [SharedModule, LovTipoContribuyenteComponent, DividerModule]
})
export class CompaniaTributarioComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('lovTipoContribuyente', { static: false })
    public lovTipoContribuyente: LovTipoContribuyenteComponent;

    compania: any = { mdatos: {} };

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TtrbCompania', 'TTRBCOMPANIA', true, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
        this.consultar();
    }

    ngAfterViewInit() {
        // this.verificaValidacionForm = false;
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
        if (this.estaVacio(this.registro.pk)) {
            this.registro.pk = this.compania.pk;
        }
    }

    public habilitarEdicion(): boolean {
        return super.habilitarEdicion();
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();

        const consulta = super.crearConsulta(this.entityBean, 'N', '', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TtrbTipoContribuyente', 'nombre', 'ncontribuyente', 'i.pk = t.ctipocontribuyente');
        consulta.addSubquery('TtrbTipoRegimen', 'nombre', 'ntiporegimen', 'i.pk = (select ctiporegimen from TtrbTipoContribuyente tc where tc.pk = t.ctipocontribuyente) ');

        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
        this.mfiltros.pk = this.appService.dtoServicios.mradicacion.ccompania;
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    grabar(): void {
        this.lmantenimiento = [];

        super.addMantenimientoPorAlias(this.alias, this.getMantenimiento(1));
        super.grabar();
    }

    validaGrabar() {
        return super.validaGrabar();
    }

    public postCommit(resp: any) {
        this.postCommitEntityBean(resp, this.getDtoMantenimiento(this.alias));
    }

    mostrarLovTipoContribuyente(): void {
        if (!this.lovTipoContribuyente.consulto) {
            this.lovTipoContribuyente.consultar();
        }
        this.lovTipoContribuyente.showDialog();
    }

    fijarLovTipoContribSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.ctipocontribuyente = reg.registro.pk;
            this.registro.mdatos.ncontribuyente = reg.registro.nombre;
            this.registro.mdatos.ntiporegimen = reg.registro.mdatos.nregimen;
            this.registro.mdatos.obligadollevarcontab = reg.registro.esobligadocontab;
            this.registro.mdatos.escontribuyenteespecial = reg.registro.escontribuyenteespecial;
        }
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consCompania = super.crearConsulta('TgenCompania', 'N', '', {}, {});
        consCompania.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.ccompania=t.pk and i.pk.cpersona=t.cpersona');
        consCompania.addSubquery('TperPersonaDetalle', 'identificacion', 'identificacion', 'i.pk.ccompania=t.pk and i.pk.cpersona=t.cpersona');
        consCompania.addSubquery('TperPersonaDetalle', 'tipodepersona', 'tipodepersona', 'i.pk.ccompania=t.pk and i.pk.cpersona=t.cpersona');
        consCompania.cantidad = 1;
        this.addConsultaCatalogos('COMPANIA', consCompania, null, null);

        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {
        if (resp.COMPANIA) {
            this.compania = resp.COMPANIA;
            if (this.compania.mdatos.tipodepersona == 'N') {
                this.compania.mdatos.ntipodepersona = 'NATURAL';
            }
            else if (this.compania.mdatos.tipodepersona == 'J') {
                this.compania.mdatos.ntipodepersona = 'JURÍDICA';
            }
        }
    }
}
