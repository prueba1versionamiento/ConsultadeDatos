import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovDocTipoDocComponent } from '@cima/modulos/documentos/lov/doctipodoc/componentes/lov.docTipoDoc.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-tipos-comprobante',
    templateUrl: 'tiposComprobante.html',
    standalone: true,
    imports: [SharedModule, LovDocTipoDocComponent]
})
export class TiposComprobanteComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovDocTipoDocComponent, { static: false })
    private lovDocTipoDoc: LovDocTipoDocComponent;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TtrbTipoComprobante', 'TTRBTIPOCOMPROBANTE', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.mcampos.camposfecha.ffin = null;
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.eselectronico = false;
        this.registro.atscompra = false;
        this.registro.atsventa = false;
        this.registro.escomprobventa = false;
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
        consulta.addSubquery('TdocTipoDocumento', 'nombre', 'ntipodocumento', 'i.pk.cmodelo=t.cmodelo and i.pk.ctipodocumento=t.ctipodocumento');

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

    mostrarLovTipoDocumento(): void {
        this.lovDocTipoDoc.showDialog();
    }

    fijarLovTipoDocumento(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.mdatos.nmodelo = reg.registro.mdatos.nmodelo;
            this.registro.mdatos.ntipodocumento = reg.registro.nombre;
            this.registro.cmodelo = reg.registro.pk.cmodelo;
            this.registro.ctipodocumento = reg.registro.pk.ctipodocumento;
        }
    }


}
