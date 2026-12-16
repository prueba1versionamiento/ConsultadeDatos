import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
    selector: 'app-grupo-requisitos-param',
    templateUrl: 'grupoRequisitos.html',
    standalone: true,
    imports: [SharedModule]
})
export class GrupoRequisitosComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    lTiposGrupos: any[] = [
        { label: '...', value: null },
        { label: 'POLÍTICAS', value: 'P' },
        { label: 'DOCUMENTOS', value: 'D' }
    ];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TbpmGrupoRequisitos', 'TBPMGRUPOREQUISITOS', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
        this.consultarCatalogos();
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
    }

    // Inicia CONSULTA *********************
    public consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp);
        consulta.cantidad = 20;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        if (resp.TBPMGRUPOREQUISITOS) {
            this.lregistros = this.lregistros.map((registro: any) => {
                registro.mdatos['ntipogrupo'] = this.lTiposGrupos.find((tipo: any) => tipo.value === registro.tipogrupo)?.label;
                return registro;
            });
        }
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        /*const consultaSucursal = super.crearConsulta("TgenSucursal", "Y", "t.nombre", {}, {});
        consultaSucursal.cantidad = 1000;
        this.addConsultaCatalogos("SUCURSAL", consultaSucursal, this.lsucursales, super.llenaListaCatalogo, "pk.csucursal");*/

        this.ejecutarConsultaCatalogos();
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

    llenarTipoGrupo(event: any) {
        this.registro.mdatos['ntipogrupo'] = this.lTiposGrupos.find((tipo: any) => tipo.value === event.value)?.label;
    }


}
