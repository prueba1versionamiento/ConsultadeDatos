import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovDocTipoDocComponent } from '@cima/modulos/documentos/lov/doctipodoc/componentes/lov.docTipoDoc.component';
import { environment } from 'src/environments/environment';
import { LovBpmGrupoRequisitosComponent } from '@cima/modulos/bpm/lov/bpmgruporequisitos/componentes/lov.bpmGrupoRequisitos.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
    selector: 'app-requisitos',
    templateUrl: 'requisitos.html',
    standalone: true,
    imports: [SharedModule, LovDocTipoDocComponent, LovBpmGrupoRequisitosComponent]
})
export class RequisitosComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovDocTipoDocComponent, { static: false })
    private lovDocTipoDoc: LovDocTipoDocComponent;

    @ViewChild(LovBpmGrupoRequisitosComponent, { static: false })
    private lovBpmGrupoRequisitos: LovBpmGrupoRequisitosComponent;

    lGrupoDocumentos: any[] = [];
    lGrupoPoliticas: any[] = [];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TbpmRequisitos', 'REQUISITOS', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.cusuario = this.appService.dtoServicios.mradicacion.cusuario;
        this.registro.fingreso = this.appService.dtoServicios.mradicacion.fcontable;
        this.registro.activo = false;
        this.registro.manejadocumento = false;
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
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TdocModelo', 'nombre', 'nmodelo', 'i.pk=t.cmodelo');
        consulta.addSubquery('TdocTipoDocumento', 'nombre', 'ntipodocumento', 'i.pk.ctipodocumento=t.ctipodocumento and i.pk.cmodelo = t.cmodelo');
        consulta.addSubquery('TbpmGrupoRequisitos', 'nombre', 'ngrupo', 'i.pk=t.cgruporequisito');
        consulta.cantidad = 20;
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
        //super.grabar();
        super.grabar({ baseurl: environment.ZIMA_TRAMITES_API });
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }


    /* LOV TIPODOCUMENTO */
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

    /* LOV GRUPOREQUISITOS */
    mostrarLovGruposRequisitos(): void {
        if (this.registro.manejadocumento) {
            this.lovBpmGrupoRequisitos.mcampos.tipogrupo = 'D';
        } else {
            this.lovBpmGrupoRequisitos.mcampos.tipogrupo = 'P';
        }
        this.lovBpmGrupoRequisitos.showDialog();
        this.lovBpmGrupoRequisitos.consultar();
    }

    fijarLovGruposSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.mdatos.ngrupo = reg.registro.nombre;
            this.registro.cgruporequisito = reg.registro.pk;
        }
    }

}
