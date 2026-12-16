import { Component, OnInit, AfterViewInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import { NgForm } from "@angular/forms";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { Consulta } from "@cima/libreria/servicios/cima-lib-dto.component";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { SelectItem } from "primeng/api";
import { SharedModule } from "@cima/util/shared/shared.module";

@Component({
    selector: "app-reportados-onu",
    templateUrl: "reportadosonu.html",
    standalone: true,
    imports: [SharedModule]
})
export class ReportadosOnuComponent extends BaseComponent implements OnInit, AfterViewInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    public ltipoidentificacion: SelectItem[] = [{ label: "...", value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TperReportado', 'TPERREPORTADO', true, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
        this.crearNuevo();
    }

    crearNuevo() {
        super.crearNuevo();
    }

    actualizar() {
        if (this.registro.tipoidentificacdetalle === 'R') {
            this.registro.nombreyapellidos = this.mcampos.nombreyapellidos;
        }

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
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        return null;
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
        //Se pone la fecha tambien en integer
        this.registro.freportenum = this.fechaToInteger(this.registro.freporte);
        this.registro.tipoidentificaccatalogo = 7;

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

        const conTipIdentificaicon = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 7 }, {}, {});
        conTipIdentificaicon.cantidad = 10;
        this.addConsultaCatalogos('TIPOIDENT', conTipIdentificaicon, this.ltipoidentificacion, super.llenaListaCatalogo, 'pk.cdetalle');

        this.ejecutarConsultaCatalogos();
    }

}
