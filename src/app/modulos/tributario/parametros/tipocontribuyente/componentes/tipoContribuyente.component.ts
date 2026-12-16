import { SelectItem } from 'primeng/api';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
@Component({
    selector: 'app-tipo-contribuyente',
    templateUrl: 'tipoContribuyente.html',
    standalone: true,
    imports: [SharedModule]
})
export class TipoContribuyenteComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    public ltiporegimen: SelectItem[] = [{ label: '...', value: null }];
    public ltiporegimenfiltro: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TtrbTipoContribuyente', 'TTRBTIPOCONTRIBUYENTE', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultaCatalogos();
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.escontribuyenteespecial = false;
        this.registro.esobligadocontab = false;
        this.registro.esagenteretencion = false;
        this.registro.esliqcompra = false;
        this.registro.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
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
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.ctiporegimen, t.nombre', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TtrbTipoRegimen', 'nombre', 'nregimen', 'i.pk = t.ctiporegimen');
        consulta.cantidad = 80;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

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

    consultaCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaTipoRegimen = super.crearConsulta('TtrbTipoRegimen', 'Y', 't.nombre', { activo: true }, null);
        consultaTipoRegimen.cantidad = 100;
        this.addConsultaCatalogos('CONSULTATIPOREGIMEN1', consultaTipoRegimen, this.ltiporegimen, super.llenaListaCatalogo, 'pk');

        const consultaTipoRegimenFiltro = super.crearConsulta('TtrbTipoRegimen', 'Y', 't.nombre', { activo: true }, null);
        consultaTipoRegimenFiltro.cantidad = 100;
        this.addConsultaCatalogos('CONSULTATIPOREGIMEN2', consultaTipoRegimenFiltro, this.ltiporegimenfiltro, super.llenaListaCatalogo, 'pk');

        this.ejecutarConsultaCatalogos();
    }

    encerarObligadoContab(): void {
        if (!this.registro.esobligadocontab) {
            this.registro.leyendaobligadocontab = null;
        }
    }

    encerarContribEspecial(): void {
        if (!this.registro.escontribuyenteespecial) {
            this.registro.escontribuyenteespecial = null;
        }
    }

    encerarAgenteRetencion(): void {
        if (!this.registro.esagenteretencion) {
            this.registro.leyendaagenteretencion = null;
            this.registro.etiquetaagenteretencion = null;
        }
    }
}
