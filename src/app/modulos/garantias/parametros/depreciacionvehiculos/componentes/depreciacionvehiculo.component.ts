import { Component, OnInit, AfterViewInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import { NgForm } from "@angular/forms";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { Consulta } from "@cima/libreria/servicios/cima-lib-dto.component";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { SelectItem } from "primeng/api";
import { SharedModule } from "@cima/util/shared/shared.module";

@Component({
    selector: "app-depreciacion-vehiculo",
    templateUrl: "depreciacionvehiculo.html",
    standalone: true,
    imports: [SharedModule]
})
export class DepreciacionVehiculoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    public ltipovehiculos: SelectItem[] = [{ label: '...', value: null }];
    public ltipovehiculosAux: any[] = [];

    constructor(router: Router, appService: AppService) {
        super(router, appService, "TgarDepreciacionVehiculos", "TGARDEPRECIACIONVEHICULOS", false, true);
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
        const consulta = super.crearConsulta(this.entityBean, "Y", "t.pk", this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TgarTipoVehiculos', 'nombre', 'nnombre', 'i.pk = t.pk.ctipovehiculo and i.activo = true');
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

        const consultaTipoVehiculos = super.crearConsulta('TgarTipoVehiculos', 'Y', 't.nombre', {}, {});
        consultaTipoVehiculos.cantidad = 1000;
        this.addConsultaCatalogos('TIPOVEHICULOS', consultaTipoVehiculos, this.ltipovehiculos, super.llenaListaCatalogo, 'pk');

        this.ejecutarConsultaCatalogos();
    }


    postQueryCatalogos(resp) {
        let datos = resp.TIPOVEHICULOS;
        if (datos) {
            this.ltipovehiculosAux = datos;
        }
    }

    nombretipovehiculo(event: any) {
        let tipovehiculo = this.ltipovehiculosAux.find(src => src.pk == event.value);
        this.registro.mdatos.nnombre = tipovehiculo.nombre;
    }

}
