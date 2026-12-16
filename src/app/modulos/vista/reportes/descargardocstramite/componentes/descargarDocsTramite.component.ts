import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { DocsTareaRequisitosFlujoComponent } from '../subcomponentes/docsTareaRequisitosFlujo.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-descargar-docs-tramite',
    template: `<div class="f-contenedor-transaccion">
        <app-docs-tarea-requisitos-flujo #requisitosproceso [verificarinformacion]="false"></app-docs-tarea-requisitos-flujo>
    </div>`,
    standalone: true,
    imports: [SharedModule, DocsTareaRequisitosFlujoComponent],
})
export class DescargarDocsTramiteComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('requisitosproceso', { static: true })
    docsRequisitosProcesoComponent: DocsTareaRequisitosFlujoComponent;

    public ldocTramiteRequisitos: any = [];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'DOCSTRAMITE', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
        this.consultarCatalogos();
        if (this.tran === 610 && this.mod === 7) {
            this.docsRequisitosProcesoComponent.mostrardescarga = true;
        } else if (this.tran === 610 && this.mod === 5) {
            this.docsRequisitosProcesoComponent.mostrardescarga = true;
        }
    }

    crearNuevo() {
    }

    actualizar() {
    }

    eliminar() {
    }

    cancelar() {
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta() {
        this.docsRequisitosProcesoComponent.lregistros = [];
        this.fijarFiltrosConsulta();
        this.docsRequisitosProcesoComponent.componenteprincipal = this.componentehijo;
        this.docsRequisitosProcesoComponent.consultar();
    }

    public fijarFiltrosConsulta() {
        this.docsRequisitosProcesoComponent.rqConsulta.idrelacionado = this.mcampos.idrelacionado;
        this.docsRequisitosProcesoComponent.rqConsulta.identificacion = this.mcampos.identificacion;
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
    }

    // Fin CONSULTA *********************


    // Inicia MANTENIMIENTO *********************
    grabar(): void {
    }

    public postCommit(resp: any) {
    }

    //Ejecuta el catalogo de grupos
    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaGrupos = super.crearConsulta('TbpmGrupoRequisitos', 'Y', 't.pk', null, null, null);
        consultaGrupos.cantidad = 200;
        this.addConsultaCatalogos('GRUPOSREQUISITOS', consultaGrupos, null, null, null);


        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp: any) {
        if (resp.GRUPOSREQUISITOS) {
            this.docsRequisitosProcesoComponent.llenarGrupoPoliticasDocumentos(resp.GRUPOSREQUISITOS);
        }
    }


    limpiarListas() {
        this.docsRequisitosProcesoComponent.lgarante = [];
        this.docsRequisitosProcesoComponent.lcodeudor = [];
        this.docsRequisitosProcesoComponent.lcogarantes = [];
    }

    actualizarListasGarante(garanteFiltrado: any) {
        this.docsRequisitosProcesoComponent.lgarante = garanteFiltrado;
    }

    actualizarListasCodeudor(codeudorFiltrado: any) {
        this.docsRequisitosProcesoComponent.lcodeudor = codeudorFiltrado;
    }

    actualizarListasCogarante(lcogarante: any) {
        let cogaranteFiltrado = lcogarante;
        cogaranteFiltrado = cogaranteFiltrado.filter((cogarante: any) => {
            return !this.estaVacio(cogarante.mdatos.cpersonavinculadaconyuge);
        }).map((cogarante: any) => {
            return {
                mdatos: {
                    npersona: cogarante.mdatos.ncogarante,
                    nrelacion: "COGARANTE",
                },
                pk: {
                    cpersona: cogarante.mdatos.cpersonavinculadaconyuge,
                    ccompania: cogarante.pk.ccompania,
                }
            }
        });
        this.docsRequisitosProcesoComponent.lcogarantes = cogaranteFiltrado;
    }

}
