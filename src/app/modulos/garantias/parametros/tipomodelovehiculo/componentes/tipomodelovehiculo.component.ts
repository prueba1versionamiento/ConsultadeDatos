import { Component, OnInit, AfterViewInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import { NgForm } from "@angular/forms";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { Consulta } from "@cima/libreria/servicios/cima-lib-dto.component";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { SelectItem } from "primeng/api";
import { SharedModule } from "@cima/util/shared/shared.module";

@Component({
    selector: "app-tipo-modelo",
    templateUrl: "tipomodelovehiculo.html",
    standalone: true,
    imports: [SharedModule]
})
export class TipoModeloVehiculoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    public lmarcavehiculo: SelectItem[] = [{ label: '...', value: null }];
    public lmarcasvehiculoaux: any[] = [];

    constructor(router: Router, appService: AppService) {
        super(router, appService, "TgarVehiculosModelo", "TIPOVEHICULOMODELO", false, false);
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
        this.registro.activo = true;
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
        if (!this.estaVacio(this.mcampos.cmarca)) {
            this.mfiltrosesp.cmarca = ` in (select a.pk from TgarVehiculosMarca a where a.nombre like '%${this.mcampos.cmarca}%')`
        }
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, "Y", "t.pk", this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TgarVehiculosMarca', 'nombre', 'nmarcanombre', 'i.pk = t.cmarca');
        consulta.cantidad = 50;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() { }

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
        const consultaProf = super.crearConsulta('TgarVehiculosMarca', 'Y', 't.pk', null, null, null);
        consultaProf.cantidad = 20;
        this.addConsultaCatalogos('MARCAVEHICULOS', consultaProf, this.lmarcavehiculo, super.llenaListaCatalogo, 'pk');
        this.ejecutarConsultaCatalogos();
    }

    fijarMarca(event: any) {
        let marca = this.lmarcasvehiculoaux.find(src => src.pk == event.value);
        this.registro.mdatos.nmarcanombre = marca.nombre;
    }
    postQueryCatalogos(resp) {
        if (!this.estaVacio(resp.MARCAVEHICULOS)) {
            this.lmarcasvehiculoaux = resp.MARCAVEHICULOS;
        }
    }

}
