import { SelectItem } from 'primeng/api';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-tipos-sustento',
    templateUrl: 'tiposDocumentoSustento.html',
    standalone: true,
    imports: [SharedModule]
})
export class TiposDocumentoSustentoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    public ltipocomprobante: SelectItem[] = [{ label: '...', value: null }];
    public ltiposustento: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TtrbTipoComprobanteSustento', 'TTRBTIPOCOMPROBSUSTENTO', false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        if (this.estaVacio(this.mfiltros.pk_ctipocomprobante)) {
            this.mostrarMensajeError("SELECCIONAR FILTRO");
            return;
        }
        super.crearNuevo();
        this.registro.pk.ctipocomprobante = this.mfiltros.pk_ctipocomprobante;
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
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.cantidad = 20;
        consulta.addSubquery('TtrbSustentoTributario', 'nombre', 'nsustento', 'i.pk = t.pk.csustento');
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

        const consultaSustento = super.crearConsulta('TtrbSustentoTributario', 'Y', 't.pk', null, null);
        consultaSustento.cantidad = 40;
        this.addConsultaCatalogos('TIPOSUSTENTOTRIBUTARIO', consultaSustento, this.ltiposustento, super.llenaListaCatalogo, 'pk');

        const consultaSustentoDiag = super.crearConsulta('TtrbTipoComprobante', 'Y', 't.pk', null, null);
        consultaSustentoDiag.cantidad = 40;
        this.addConsultaCatalogos('TIPOCONTRIBUYENTECOMPRA', consultaSustentoDiag, this.ltipocomprobante, super.llenaListaCatalogo, 'pk');

        this.ejecutarConsultaCatalogos();
    }

    public cambiarNombreSustento(event: any) {
        for (const i in this.ltiposustento) {
            if (this.ltiposustento.hasOwnProperty(i)) {
                const reg: any = this.ltiposustento[i];
                if (reg.value === event.value) {
                    this.registro.mdatos.nsustento = reg.label;
                }
            }
        }
    }
}